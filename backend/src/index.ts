import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import cors from '@koa/cors';
import { config, validateConfig } from './config';

import authRoutes from './routes/auth';
import nlqRoutes from './routes/nlq';
import orgRoutes from './routes/organization';
import schemaRoutes from './routes/schema';
import mockAuthRoutes from './mocks/authRoutes';
import mockUserRoutes from './mocks/userRoutes';
import mockQueryRoutes from './mocks/queryRoutes';

// Validate configuration before starting server
try {
  validateConfig();
  console.log('✓ Configuration validation passed');
} catch (error: any) {
  console.error('✗ Configuration validation failed:', error.message);
  process.exit(1);
}

const app = new Koa();

// Error handling middleware
app.on('error', (err, ctx) => {
  console.error('Server error:', err);
  if (ctx) {
    ctx.status = err.status || 500;
    ctx.body = {
      message: 'Internal server error',
      status_code: ctx.status,
      timestamp: new Date().toISOString()
    };
  }
});

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['http://localhost:3000'];

app.use(cors({
  origin: (ctx) => {
      const requestOrigin = ctx.request.header.origin;
      if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
        return requestOrigin; 
      }
      return ''; 
  },
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Body parser with limits
app.use(bodyParser({
  enableTypes: ['json', 'form'],
  jsonLimit: '10mb',
  formLimit: '10mb',
  textLimit: '10mb'
}));

// Request logging middleware
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  
  console.log(`${ctx.method} ${ctx.url} - ${ctx.status} - ${ms}ms`);
});

// Routes
app.use(authRoutes.routes()).use(authRoutes.allowedMethods());
app.use(nlqRoutes.routes()).use(nlqRoutes.allowedMethods());
// app.use(orgRoutes.routes()).use(orgRoutes.allowedMethods());
app.use(schemaRoutes.routes()).use(schemaRoutes.allowedMethods());

// Mock routes (for development)
const useMockEndpoints = process.env.USE_MOCK_ENDPOINTS === 'true';
if (useMockEndpoints) {
  console.log('🔧 Using mock endpoints for development');
  app.use(mockAuthRoutes.routes()).use(mockAuthRoutes.allowedMethods());
  app.use(mockUserRoutes.routes()).use(mockUserRoutes.allowedMethods());
  app.use(mockQueryRoutes.routes()).use(mockQueryRoutes.allowedMethods());
}

// 404 handler
app.use(async (ctx) => {
  ctx.status = 404;
  ctx.body = {
    message: 'Endpoint not found',
    status_code: 404,
    timestamp: new Date().toISOString()
  };
});

// Start server
const server = app.listen(config.port, () => {
  console.log(`🚀 NLQ Client Agent server running on port ${config.port}`);
  console.log(`📊 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Backend API: ${config.nlqSaasApiUrl}`);
  console.log(`📝 Log level: ${config.logLevel}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;