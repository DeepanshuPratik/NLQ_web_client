import Router from 'koa-router';
import { Context } from 'koa';
import { authMiddleware } from '../middleware/authMiddleware';
import { DatabaseConnection } from '../services/databaseConnection';
import { SchemaExtractor } from '../services/schemaExtractor';
import { DatabaseConfig, DatabaseSchema, SchemaExtractionOptions } from '../types/database';
import { ExtractSchemaRequest } from '../types/mockDataTypes';

const router = new Router();

// Store database connections in memory (in production, use a proper connection manager)
const connections = new Map<string, DatabaseConnection>();

// Test database connection
router.post('/test', authMiddleware, async (ctx: Context) => {
  try {
    const dbConfig: DatabaseConfig = ctx.request.body as DatabaseConfig;
    
    if (!dbConfig.type || !dbConfig.host || !dbConfig.database || !dbConfig.username || !dbConfig.password) {
      ctx.status = 400;
      ctx.body = {
        message: 'Missing required database configuration fields',
        required: ['type', 'host', 'database', 'username', 'password']
      };
      return;
    }

    const dbConnection = new DatabaseConnection(dbConfig);
    const isValid = await dbConnection.testConnection();
    
    await dbConnection.close();

    ctx.body = {
      success: isValid,
      message: isValid ? 'Database connection successful' : 'Database connection failed'
    };
  } catch (error: any) {
    ctx.status = 400;
    ctx.body = {
      success: false,
      message: 'Database connection test failed',
      error: error.message
    };
  }
});

// Extract database schema
router.post('/extract', authMiddleware, async (ctx: Context) => {
  try {
    const { databaseConfig, options } = ctx.request.body as ExtractSchemaRequest;

    if (!databaseConfig.type || !databaseConfig.host || !databaseConfig.database || 
        !databaseConfig.username || !databaseConfig.password || !options) {
      ctx.status = 400;
      ctx.body = {
        message: 'Missing required database configuration fields',
        required: ['type', 'host', 'database', 'username', 'password']
      };
      return;
    }

    const dbConnection = new DatabaseConnection(databaseConfig);
    await dbConnection.connect();

    const schemaExtractor = new SchemaExtractor(dbConnection);
    
    // Validate schema extraction capabilities first
    const validation = await schemaExtractor.validateSchemaExtraction();
    if (!validation.valid) {
      await dbConnection.close();
      ctx.status = 400;
      ctx.body = {
        message: 'Schema extraction validation failed',
        errors: validation.errors
      };
      return;
    }

    // Extract schema
    const schema: DatabaseSchema = await schemaExtractor.extractSchema(options);
    
    await dbConnection.close();

    ctx.body = {
      success: true,
      schema
    };
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: 'Schema extraction failed',
      error: error.message
    };
  }
});

// Get supported database types
router.get('/types', authMiddleware, async (ctx: Context) => {
  ctx.body = {
    supported: ['postgresql', 'mysql', 'sqlserver'],
    description: {
      postgresql: 'PostgreSQL database',
      mysql: 'MySQL database', 
      sqlserver: 'Microsoft SQL Server'
    }
  };
});

// Get schema extraction options
router.get('/options', authMiddleware, async (ctx: Context) => {
  ctx.body = {
    options: {
      includeRowCount: {
        type: 'boolean',
        default: false,
        description: 'Include row counts for each table (may be slow for large databases)'
      },
      includeSampleData: {
        type: 'boolean', 
        default: false,
        description: 'Include sample data rows for each table'
      },
      sampleRows: {
        type: 'number',
        default: 3,
        description: 'Number of sample rows to include if includeSampleData is true'
      },
      excludeSchemas: {
        type: 'array',
        default: [],
        description: 'Schema names to exclude from extraction'
      },
      excludeTables: {
        type: 'array', 
        default: [],
        description: 'Table names to exclude from extraction'
      },
      includeViews: {
        type: 'boolean',
        default: true,
        description: 'Include database views in the schema extraction'
      }
    }
  };
});

// Validate database configuration format
router.post('/validate-config', authMiddleware, async (ctx: Context) => {
  try {
    const config: DatabaseConfig = ctx.request.body as DatabaseConfig;
    const errors: string[] = [];
    const warnings: string[] = [];

    // Required fields validation
    const requiredFields = ['type', 'host', 'database', 'username', 'password'];
    for (const field of requiredFields) {
      if (!config[field as keyof DatabaseConfig]) {
        errors.push(`${field} is required`);
      }
    }

    // Type validation
    const validTypes = ['postgresql', 'mysql', 'sqlserver'];
    if (config.type && !validTypes.includes(config.type)) {
      errors.push(`Invalid database type. Must be one of: ${validTypes.join(', ')}`);
    }

    // Port validation
    if (config.port && (config.port < 1 || config.port > 65535)) {
      errors.push('Port must be between 1 and 65535');
    }

    // Default port suggestions
    if (!config.port && config.type) {
      const defaultPorts = {
        postgresql: 5432,
        mysql: 3306,
        sqlserver: 1433
      };
      warnings.push(`No port specified. Default port for ${config.type} is ${defaultPorts[config.type as keyof typeof defaultPorts]}`);
    }

    // Connection timeout validation
    if (config.connectionTimeout && config.connectionTimeout < 1000) {
      warnings.push('Connection timeout should be at least 1000ms (1 second)');
    }

    ctx.status = errors.length > 0 ? 400 : 200;
    ctx.body = {
      valid: errors.length === 0,
      errors,
      warnings
    };
  } catch (error: any) {
    ctx.status = 400;
    ctx.body = {
      valid: false,
      errors: [`Configuration validation failed: ${error.message}`],
      warnings: []
    };
  }
});

export default router;