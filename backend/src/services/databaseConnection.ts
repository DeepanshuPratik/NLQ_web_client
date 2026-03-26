import { Pool, PoolClient } from 'pg';
import mysql from 'mysql2/promise';
import sql from 'mssql';
import { DatabaseConfig, DatabaseTlsConfig, DatabaseType } from '../types/database';
import type { SslOptions as MySqlSslOptions } from 'mysql2';

export class DatabaseConnection {
  private config: DatabaseConfig;
  private pgPool?: Pool;
  private mysqlPool?: mysql.Pool;
  private sqlPool?: sql.ConnectionPool;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    try {
      switch (this.config.type) {
        case 'postgresql':
          await this.connectPostgreSQL();
          break;
        case 'mysql':
          await this.connectMySQL();
          break;
        case 'sqlserver':
          await this.connectSQLServer();
          break;
        default:
          throw new Error(`Unsupported database type: ${this.config.type}`);
      }
    } catch (error) {
      throw new Error(`Failed to connect to database: ${error}`);
    }
  }

  private async connectPostgreSQL(): Promise<void> {
    this.pgPool = new Pool({
      host: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.username,
      password: this.config.password,
      ssl: toPostgresSsl(this.config.tls),
      connectionTimeoutMillis: this.config.connectionTimeout || 30000,
      max: 10,
      idleTimeoutMillis: 30000,
    });
    
    // Test connection
    const client = await this.pgPool.connect();
    await client.query('SELECT 1');
    client.release();
  }

  private async connectMySQL(): Promise<void> {
    const mysqlSsl = this.config.tls
    ? {
        ca: this.config.tls.ca,
        cert: this.config.tls.cert,
        key: this.config.tls.key,
        rejectUnauthorized: this.config.tls.rejectUnauthorized,
      }
    : undefined;
    
    this.mysqlPool = mysql.createPool({
      host: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.username,
      password: this.config.password,
      ssl: toMySqlSsl(this.config.tls),
      connectionLimit: 10,
      connectTimeout: this.config.connectionTimeout || 30000,
    });
    
    // Test connection
    const connection = await this.mysqlPool.getConnection();
    await connection.query('SELECT 1');
    connection.release();
  }

  private async connectSQLServer(): Promise<void> {
    this.sqlPool = new sql.ConnectionPool({
      server: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.username,
      password: this.config.password,
      options: {
        encrypt: toSqlServerEncrypt(this.config.tls),
        trustServerCertificate: true, 
      },
      connectionTimeout: this.config.connectionTimeout || 30000,
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
      },
    });
    
    await this.sqlPool.connect();
  }

  async query(sql: string, params?: any[]): Promise<any[]> {
    try {
      switch (this.config.type) {
        case 'postgresql':
          return await this.queryPostgreSQL(sql, params);
        case 'mysql':
          return await this.queryMySQL(sql, params);
        case 'sqlserver':
          return await this.querySQLServer(sql, params);
        default:
          throw new Error(`Unsupported database type: ${this.config.type}`);
      }
    } catch (error) {
      throw new Error(`Query failed: ${error}`);
    }
  }

  private async queryPostgreSQL(sql: string, params?: any[]): Promise<any[]> {
    if (!this.pgPool) throw new Error('PostgreSQL not connected');
    
    const client = await this.pgPool.connect();
    try {
      const result = await client.query(sql, params);
      return result.rows;
    } finally {
      client.release();
    }
  }

  private async queryMySQL(sql: string, params?: any[]): Promise<any[]> {
    if (!this.mysqlPool) throw new Error('MySQL not connected');
    
    const [rows] = await this.mysqlPool.execute(sql, params);
    return Array.isArray(rows) ? rows : [];
  }

  private async querySQLServer(sql: string, params?: any[]): Promise<any[]> {
    if (!this.sqlPool) throw new Error('SQL Server not connected');
    
    const request = this.sqlPool.request();
    
    // Add parameters if provided
    if (params) {
      params.forEach((param, index) => {
        request.input(`param${index}`, param);
      });
      
      // Replace ? with @param0, @param1, etc.
      let paramSql = sql;
      params.forEach((_, index) => {
        paramSql = paramSql.replace('?', `@param${index}`);
      });
      sql = paramSql;
    }
    
    const result = await request.query(sql);
    return result.recordset;
  }

  async close(): Promise<void> {
    try {
      if (this.pgPool) {
        await this.pgPool.end();
        this.pgPool = undefined;
      }
      if (this.mysqlPool) {
        await this.mysqlPool.end();
        this.mysqlPool = undefined;
      }
      if (this.sqlPool) {
        await this.sqlPool.close();
        this.sqlPool = undefined;
      }
    } catch (error) {
      console.error('Error closing database connection:', error);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.query('SELECT 1');
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    }
  }

  getDatabaseType(): DatabaseType {
    return this.config.type;
  }

  getDatabaseName(): string {
    return this.config.database;
  }
}

import type { ConnectionOptions as PgSslOptions } from 'tls';

function toPostgresSsl(
  tls?: DatabaseTlsConfig
): false | PgSslOptions {
  if (!tls?.enabled) return false;

  return {
    ca: tls.ca,
    cert: tls.cert,
    key: tls.key,
    rejectUnauthorized: tls.rejectUnauthorized ?? true,
  };
}

function toMySqlSsl(
  tls?: DatabaseTlsConfig
): MySqlSslOptions | undefined {
  if (!tls?.enabled) return undefined;

  return {
    ca: tls.ca,
    cert: tls.cert,
    key: tls.key,
    rejectUnauthorized: tls.rejectUnauthorized ?? true,
  };
}

function toSqlServerEncrypt(tls?: DatabaseTlsConfig): boolean {
  return !!tls?.enabled;
}
