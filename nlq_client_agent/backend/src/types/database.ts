export type DatabaseType = 'postgresql' | 'mysql' | 'sqlserver';

export interface DatabaseTlsConfig {
  enabled: boolean;
  ca?: string | Buffer;
  cert?: string | Buffer;
  key?: string | Buffer;
  rejectUnauthorized?: boolean;
}

export interface DatabaseConfig {
  type: DatabaseType;
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  tls?: DatabaseTlsConfig;
  connectionTimeout?: number;
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
  defaultValue?: string;
  maxLength?: number;
}

export interface TableInfo {
  name: string;
  schema?: string;
  columns: ColumnInfo[];
  rowCount?: number;
}

export interface DatabaseSchema {
  databaseName: string;
  databaseType: DatabaseType;
  tables: TableInfo[];
  schemas?: string[];
  extractedAt: string;
}

export interface SchemaExtractionOptions {
  includeRowCount?: boolean;
  includeSampleData?: boolean;
  sampleRows?: number;
  excludeSchemas: string[];
  excludeTables: string[];
  includeViews?: boolean;
}