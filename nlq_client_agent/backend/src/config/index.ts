import dotenv from 'dotenv';

dotenv.config();

interface ServiceConfig {
  port: number;
  nlqSaasApiUrl: string;
  jwtSecret: string;
  nodeEnv: string;
  logLevel: string;
  timeout: number;
  maxRetries: number;
  baseRetryDelay: number;
  // Database configuration
  defaultDbConnectionTimeout: number;
  defaultDbMaxConnections: number;
  enableSchemaCaching: boolean;
  schemaCacheTimeout: number;
  useMockEndpoints: boolean;
}

export const config: ServiceConfig = {
  port: parseInt(process.env.CLIENT_AGENT_PORT || '4000', 10),
  nlqSaasApiUrl: process.env.NLQ_SAAS_API_URL || 'http://localhost:8000',
  jwtSecret: process.env.CLIENT_JWT_SECRET || 'your-secret-key',
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  timeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
  maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
  baseRetryDelay: parseInt(process.env.BASE_RETRY_DELAY || '1000', 10),
  // Database configuration
  defaultDbConnectionTimeout: parseInt(process.env.DEFAULT_DB_CONNECTION_TIMEOUT || '30000', 10),
  defaultDbMaxConnections: parseInt(process.env.DEFAULT_DB_MAX_CONNECTIONS || '10', 10),
  enableSchemaCaching: process.env.ENABLE_SCHEMA_CACHING === 'true',
  schemaCacheTimeout: parseInt(process.env.SCHEMA_CACHE_TIMEOUT || '3600', 10), // 1 hour
  // Mock endpoints
  useMockEndpoints: process.env.USE_MOCK_ENDPOINTS === 'true',
};

// Validation
export function validateConfig(): void {
  const requiredEnvVars = ['CLIENT_JWT_SECRET'];
  
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Missing required environment variable: ${envVar}`);
    }
  }

  if (config.port < 1 || config.port > 65535) {
    throw new Error('CLIENT_AGENT_PORT must be between 1 and 65535');
  }

  try {
    new URL(config.nlqSaasApiUrl);
  } catch {
    throw new Error('NLQ_SAAS_API_URL must be a valid URL');
  }
}

export default config;