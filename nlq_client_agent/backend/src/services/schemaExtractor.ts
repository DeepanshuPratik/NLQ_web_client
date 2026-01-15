import { DatabaseConnection } from './databaseConnection';
import { DatabaseSchema, TableInfo, ColumnInfo, SchemaExtractionOptions } from '../types/database';

export class SchemaExtractor {
  private dbConnection: DatabaseConnection;

  constructor(dbConnection: DatabaseConnection) {
    this.dbConnection = dbConnection;
  }

  async extractSchema(options: SchemaExtractionOptions): Promise<DatabaseSchema> {
    const {
      includeRowCount = false,
      includeSampleData = false,
      sampleRows = 3,
      excludeSchemas = [],
      excludeTables = [],
      includeViews = true
    } = options;

    const dbType = this.dbConnection.getDatabaseType();
    const databaseName = this.dbConnection.getDatabaseName();

    let tables: TableInfo[] = [];
    let schemas: string[] = [];

    switch (dbType) {
      case 'postgresql':
        ({ tables, schemas } = await this.extractPostgreSQLSchema(options));
        break;
      case 'mysql':
        ({ tables, schemas } = await this.extractMySQLSchema(options));
        break;
      case 'sqlserver':
        ({ tables, schemas } = await this.extractSQLServerSchema(options));
        break;
      default:
        throw new Error(`Unsupported database type: ${dbType}`);
    }

    // Add row counts if requested
    if (includeRowCount) {
      tables = await this.addRowCounts(tables);
    }

    return {
      databaseName,
      databaseType: dbType,
      tables,
      schemas: schemas.length > 0 ? schemas : undefined,
      extractedAt: new Date().toISOString()
    };
  }

  private async extractPostgreSQLSchema(options: SchemaExtractionOptions): Promise<{ tables: TableInfo[], schemas: string[] }> {
    const { excludeSchemas, excludeTables, includeViews = true } = options;

    // Get all schemas
    const schemaQuery = `
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
      ORDER BY schema_name
    `;
    const schemaResult = await this.dbConnection.query(schemaQuery);
    const schemas = schemaResult.map((row: any) => row.schema_name);

    // Get tables and views
    const tableTypeFilter = includeViews ? "'BASE TABLE', 'VIEW'" : "'BASE TABLE'";
    const tableQuery = `
      SELECT 
        table_schema as schema_name,
        table_name,
        table_type
      FROM information_schema.tables 
      WHERE table_schema NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
        AND table_type IN (${tableTypeFilter})
        ${excludeSchemas.length > 0 ? `AND table_schema NOT IN (${excludeSchemas.map(s => `'${s}'`).join(', ')})` : ''}
        ${excludeTables.length > 0 ? `AND table_name NOT IN (${excludeTables.map(t => `'${t}'`).join(', ')})` : ''}
      ORDER BY table_schema, table_name
    `;
    const tableResult = await this.dbConnection.query(tableQuery);

    const tables: TableInfo[] = [];

    for (const tableRow of tableResult) {
      const columns = await this.extractPostgreSQLColumns(tableRow.schema_name, tableRow.table_name);
      
      tables.push({
        name: tableRow.table_name,
        schema: tableRow.schema_name,
        columns
      });
    }

    return { tables, schemas };
  }

  private async extractPostgreSQLColumns(schemaName: string, tableName: string): Promise<ColumnInfo[]> {
    const columnQuery = `
      SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default,
        character_maximum_length,
        CASE WHEN column_name IN (
          SELECT column_name 
          FROM information_schema.table_constraints tc
          JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
          WHERE tc.table_schema = $1 AND tc.table_name = $2 AND tc.constraint_type = 'PRIMARY KEY'
        ) THEN true ELSE false END as is_primary_key
      FROM information_schema.columns 
      WHERE table_schema = $1 AND table_name = $2
      ORDER BY ordinal_position
    `;
    
    const result = await this.dbConnection.query(columnQuery, [schemaName, tableName]);
    
    return result.map((row: any) => ({
      name: row.column_name,
      type: row.data_type,
      nullable: row.is_nullable === 'YES',
      primaryKey: row.is_primary_key,
      defaultValue: row.column_default,
      maxLength: row.character_maximum_length
    }));
  }

  private async extractMySQLSchema(options: SchemaExtractionOptions): Promise<{ tables: TableInfo[], schemas: string[] }> {
    const { excludeTables, includeViews = true } = options;

    // Get database name as schema for MySQL
    const databaseName = this.dbConnection.getDatabaseName();
    const schemas = [databaseName];

    const viewTypeFilter = includeViews ? "'BASE TABLE', 'VIEW'" : "'BASE TABLE'";
    const tableQuery = `
      SELECT 
        table_name,
        table_type
      FROM information_schema.tables 
      WHERE table_schema = ?
        AND table_type IN (${viewTypeFilter})
        ${excludeTables.length > 0 ? `AND table_name NOT IN (${excludeTables.map(t => '?').join(', ')})` : ''}
      ORDER BY table_name
    `;

    const params = [databaseName, ...excludeTables];
    const tableResult = await this.dbConnection.query(tableQuery, params);

    const tables: TableInfo[] = [];

    for (const tableRow of tableResult) {
      const columns = await this.extractMySQLColumns(databaseName, tableRow.table_name);
      
      tables.push({
        name: tableRow.table_name,
        schema: databaseName,
        columns
      });
    }

    return { tables, schemas };
  }

  private async extractMySQLColumns(schemaName: string, tableName: string): Promise<ColumnInfo[]> {
    const columnQuery = `
      SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default,
        character_maximum_length,
        column_key = 'PRI' as is_primary_key
      FROM information_schema.columns 
      WHERE table_schema = ? AND table_name = ?
      ORDER BY ordinal_position
    `;
    
    const result = await this.dbConnection.query(columnQuery, [schemaName, tableName]);
    
    return result.map((row: any) => ({
      name: row.column_name,
      type: row.data_type,
      nullable: row.is_nullable === 'YES',
      primaryKey: row.is_primary_key,
      defaultValue: row.column_default,
      maxLength: row.character_maximum_length
    }));
  }

  private async extractSQLServerSchema(options: SchemaExtractionOptions): Promise<{ tables: TableInfo[], schemas: string[] }> {
    const { excludeSchemas, excludeTables, includeViews = true } = options;
    // Get schemas
    const schemaQuery = `
      SELECT DISTINCT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name NOT IN ('sys', 'information_schema', 'guest', 'db_owner', 'db_accessadmin', 'db_securityadmin', 'db_ddladmin')
      ORDER BY schema_name
    `;
    const schemaResult = await this.dbConnection.query(schemaQuery);
    const schemas = schemaResult.map((row: any) => row.schema_name);
    // Get tables and views
    const tableTypeFilter = includeViews ? "'BASE TABLE', 'VIEW'" : "'BASE TABLE'";
    const tableQuery = `
      SELECT 
        TABLE_SCHEMA as schema_name,
        TABLE_NAME as table_name,
        TABLE_TYPE as table_type
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA NOT IN ('sys', 'information_schema')
        AND TABLE_TYPE IN (${tableTypeFilter})
        ${excludeSchemas.length > 0 ? `AND TABLE_SCHEMA NOT IN (${excludeSchemas.map(s => `'${s}'`).join(', ')})` : ''}
        ${excludeTables.length > 0 ? `AND TABLE_NAME NOT IN (${excludeTables.map(t => `'${t}'`).join(', ')})` : ''}
      ORDER BY TABLE_SCHEMA, TABLE_NAME
    `;
    const tableResult = await this.dbConnection.query(tableQuery);

    const tables: TableInfo[] = [];

    for (const tableRow of tableResult) {
      const columns = await this.extractSQLServerColumns(tableRow.schema_name, tableRow.table_name);
      
      tables.push({
        name: tableRow.table_name,
        schema: tableRow.schema_name,
        columns
      });
    }

    return { tables, schemas };
  }

  private async extractSQLServerColumns(schemaName: string, tableName: string): Promise<ColumnInfo[]> {
    const columnQuery = `
      SELECT 
        c.COLUMN_NAME,
        c.DATA_TYPE,
        c.IS_NULLABLE,
        c.COLUMN_DEFAULT,
        c.CHARACTER_MAXIMUM_LENGTH,
        CASE WHEN pk.COLUMN_NAME IS NOT NULL THEN 1 ELSE 0 END as is_primary_key
      FROM INFORMATION_SCHEMA.COLUMNS c
      LEFT JOIN (
        SELECT ku.TABLE_CATALOG, ku.TABLE_SCHEMA, ku.TABLE_NAME, ku.COLUMN_NAME
        FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
        JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE ku ON tc.CONSTRAINT_NAME = ku.CONSTRAINT_NAME
        WHERE tc.CONSTRAINT_TYPE = 'PRIMARY KEY'
      ) pk ON c.TABLE_CATALOG = pk.TABLE_CATALOG 
              AND c.TABLE_SCHEMA = pk.TABLE_SCHEMA 
              AND c.TABLE_NAME = pk.TABLE_NAME 
              AND c.COLUMN_NAME = pk.COLUMN_NAME
      WHERE c.TABLE_SCHEMA = ? AND c.TABLE_NAME = ?
      ORDER BY c.ORDINAL_POSITION
    `;
    
    const result = await this.dbConnection.query(columnQuery, [schemaName, tableName]);
    
    return result.map((row: any) => ({
      name: row.COLUMN_NAME,
      type: row.DATA_TYPE,
      nullable: row.IS_NULLABLE === 'YES',
      primaryKey: row.is_primary_key === 1,
      defaultValue: row.COLUMN_DEFAULT,
      maxLength: row.CHARACTER_MAXIMUM_LENGTH
    }));
  }

  private async addRowCounts(tables: TableInfo[]): Promise<TableInfo[]> {
    const dbType = this.dbConnection.getDatabaseType();
    
    for (const table of tables) {
      try {
        let countQuery: string;
        let params: any[] = [];

        switch (dbType) {
          case 'postgresql':
            countQuery = 'SELECT COUNT(*) as count FROM "${?}"."${?}"';
            params = [table.schema, table.name];
            break;
          case 'mysql':
            countQuery = 'SELECT COUNT(*) as count FROM `?`.`?`';
            params = [table.schema, table.name];
            break;
          case 'sqlserver':
            countQuery = 'SELECT COUNT(*) as count FROM [?].[?]';
            params = [table.schema, table.name];
            break;
          default:
            continue;
        }

        const result = await this.dbConnection.query(countQuery, params);
        table.rowCount = parseInt(result[0]?.count || '0');
      } catch (error) {
        console.warn(`Failed to get row count for table ${table.name}:`, error);
        table.rowCount = 0;
      }
    }

    return tables;
  }

  async validateSchemaExtraction(): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    try {
      // Test basic connection
      const connectionValid = await this.dbConnection.testConnection();
      if (!connectionValid) {
        errors.push('Database connection failed');
        return { valid: false, errors };
      }

      // Test schema information access
      const testQuery = this.dbConnection.getDatabaseType() === 'postgresql' 
        ? 'SELECT COUNT(*) FROM information_schema.tables LIMIT 1'
        : 'SELECT COUNT(*) FROM information_schema.tables LIMIT 1';
      
      await this.dbConnection.query(testQuery);
      
      return { valid: true, errors };
    } catch (error) {
      errors.push(`Schema extraction validation failed: ${error}`);
      return { valid: false, errors };
    }
  }
}