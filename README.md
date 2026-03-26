# NLQ Client Agent

A Node.js/TypeScript API gateway that provides client-side access to the NLQ (Natural Language Query) SaaS service.

## Overview

The NLQ Client Agent acts as a secure gateway between client applications and the Python-based NLQ SaaS backend. It handles authentication, request validation, and provides a clean REST API for converting natural language queries to SQL.

## Architecture

```
Client Application → NLQ Client Agent (Node.js) ←→ Client Database
                     (Port 4000)                   (Local Connection)
                     JWT Auth                      Schema Extraction
                     Request Validation            Query Execution
                     Error Handling                Direct DB Access
                     Retry Logic                   SQL Validation
                       ↓
                     NLQ SaaS (Python/FastAPI)
                     (Port 8000)
                     Multi-Agent AI Processing
                     LLM Integration
                     SQL Generation
                     Query Validation
```

## Features

- **🔐 JWT Authentication**: Secure token-based authentication
- **🗄️ Database Support**: Connect to PostgreSQL, MySQL, SQL Server
- **📊 Schema Extraction**: Extract database schemas locally without data exposure
- **📝 Type Safety**: Full TypeScript support with comprehensive type definitions
- **🔄 Retry Logic**: Exponential backoff for network resilience
- **⚡ Request Validation**: Input sanitization and validation
- **📊 Error Handling**: Comprehensive error responses with proper HTTP status codes
- **🏥 Health Checks**: Service health monitoring
- **📝 OpenAPI Spec**: Complete API documentation
- **🔧 Configuration**: Environment-based configuration management
- **🔒 Data Privacy**: Schema-only sharing keeps your data on-premise

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User authentication

### Database Schema Management
- `POST /api/v1/schema/test` - Test database connection
- `POST /api/v1/schema/extract` - Extract database schema
- `GET /api/v1/schema/types` - Get supported database types
- `GET /api/v1/schema/options` - Get schema extraction options
- `POST /api/v1/schema/validate-config` - Validate database configuration

### NLQ Processing
- `POST /api/v1/nlq/query` - Process natural language query
- `GET /api/v1/nlq/health` - Service health check
- `GET /api/v1/nlq/analytics` - Query analytics (placeholder)

## Quick Start

### Prerequisites
- Node.js 18+
- TypeScript
- NLQ SaaS service running on port 8000

### Installation

```bash
cd nlq_client_agent/backend
npm install
```

### Environment Variables

Create a `.env` file:

```env
# Server Configuration
CLIENT_AGENT_PORT=4000
NODE_ENV=development
LOG_LEVEL=info

# Authentication
CLIENT_JWT_SECRET=your-super-secret-jwt-key

# Backend Service
NLQ_SAAS_API_URL=http://localhost:8000

# Request Handling
REQUEST_TIMEOUT=30000
MAX_RETRIES=3
BASE_RETRY_DELAY=1000

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080

# Database Configuration (optional defaults)
DEFAULT_DB_CONNECTION_TIMEOUT=30000
DEFAULT_DB_MAX_CONNECTIONS=10
ENABLE_SCHEMA_CACHING=true
SCHEMA_CACHE_TIMEOUT=3600
```

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

## API Usage Examples

### Test Database Connection
```bash
curl -X POST http://localhost:4000/api/v1/schema/test \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "type": "postgresql",
    "host": "localhost",
    "port": 5432,
    "database": "mydb",
    "username": "user",
    "password": "password"
  }'
```

### Extract Database Schema
```bash
curl -X POST http://localhost:4000/api/v1/schema/extract \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "databaseConfig": {
      "type": "postgresql",
      "host": "localhost",
      "port": 5432,
      "database": "mydb",
      "username": "user",
      "password": "password"
    },
    "options": {
      "includeRowCount": false,
      "includeViews": true,
      "excludeSchemas": ["information_schema", "pg_catalog"]
    }
  }'
```

### Get Supported Database Types
```bash
curl -X GET http://localhost:4000/api/v1/schema/types \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Login
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Process NLQ Query
```bash
curl -X POST http://localhost:4000/api/v1/nlq/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "natural_language_query": "Show me all users who registered in the last month",
    "provider_selected": "openai",
    "model_selected": "gpt-4"
  }'
```

### Health Check
```bash
curl -X GET http://localhost:4000/api/v1/nlq/health \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Response Formats

### Success Response (NLQ Query)
```json
{
  "status": "success",
  "query": "SELECT * FROM users WHERE created_at >= NOW() - INTERVAL '30 days'",
  "tokens_used": 150,
  "metadata": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "organization_id": "org_123",
    "provider_used": "openai",
    "model_used": "gpt-4"
  }
}
```

### Error Response
```json
{
  "message": "Invalid token format",
  "status_code": 401,
  "details": {
    "error_type": "jwt_error"
  }
}
```

## Type Definitions

The service includes comprehensive TypeScript types:

- `NLQRequest` - Request payload for NLQ processing
- `NLQResponse` - Response from NLQ processing
- `AuthenticatedUser` - User authentication context
- `ErrorResponse` - Standardized error format

See `src/types/nlq.ts` for complete type definitions.

## Error Handling

The client agent implements comprehensive error handling:

- **400 Bad Request**: Invalid input data
- **401 Unauthorized**: Invalid or expired JWT token
- **403 Forbidden**: Missing organization access
- **408 Request Timeout**: Query processing took too long
- **500 Internal Server Error**: Unexpected server errors
- **502 Bad Gateway**: Backend service unavailable

## Retry Logic

Network requests to the NLQ SaaS backend include automatic retry logic:

- **Maximum retries**: 3 attempts (configurable)
- **Backoff strategy**: Exponential backoff with jitter
- **Retry conditions**: Network errors, 5xx server errors, rate limiting (429)
- **Timeout**: 30 seconds per request (configurable)

## Monitoring

### Health Checks

The service provides health check endpoints:

- **Client Agent Health**: `/api/v1/nlq/health`
- **Backend Connectivity**: Automatic health check of NLQ SaaS service
- **Response Format**: Service status, timestamp, backend health

### Logging

Structured logging includes:

- Request method, URL, status, and response time
- Error details with stack traces
- JWT validation errors
- Backend service connectivity issues

## Security

### Authentication
- JWT-based authentication using RS256 or HS256
- Token expiration handling
- Admin role support for protected endpoints

### Input Validation
- Request payload validation
- Query length limits (max 2000 characters)
- SQL injection prevention (handled by backend)
- Rate limiting support (via backend)

### CORS
- Configurable allowed origins
- Credentials support
- Proper preflight handling

## OpenAPI Specification

Complete API documentation is available in `api-spec.yaml`:

```bash
# View the OpenAPI spec
cat api-spec.yaml

# Use with Swagger UI or other API documentation tools
```

## Development

### Project Structure
```
src/
├── config/           # Configuration management
├── middleware/       # Koa middleware (auth, validation)
├── routes/          # API route handlers
├── services/        # Business logic and external API calls
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── index.ts         # Application entry point
```

### Adding New Endpoints

1. Define types in `src/types/nlq.ts`
2. Create route handler in `src/routes/`
3. Add middleware as needed (auth, validation)
4. Update OpenAPI specification
5. Add tests

### Configuration Management

All configuration is managed through environment variables:

```typescript
import { config } from './config';

// Access configuration
const apiUrl = config.nlqSaasApiUrl;
const timeout = config.timeout;
```

## Deployment

### Docker Support

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 4000
CMD ["node", "dist/index.js"]
```

### Environment-Specific Configs

- **Development**: Local development with hot reload
- **Staging**: Testing environment with production-like settings
- **Production**: Optimized build with security headers

## Troubleshooting

### Common Issues

1. **JWT Token Errors**
   - Check `CLIENT_JWT_SECRET` is set
   - Verify token format and expiration

2. **Backend Connection Errors**
   - Ensure NLQ SaaS service is running on port 8000
   - Check `NLQ_SAAS_API_URL` configuration

3. **Request Timeouts**
   - Increase `REQUEST_TIMEOUT` for complex queries
   - Check backend service performance

4. **CORS Issues**
   - Verify `ALLOWED_ORIGINS` includes client domains
   - Check preflight request handling

### Debug Mode

Enable debug logging:

```env
LOG_LEVEL=debug
NODE_ENV=development
```

## Contributing

1. Follow existing code patterns
2. Add TypeScript types for new functionality
3. Update OpenAPI specification
4. Add comprehensive error handling
5. Include request/response logging

## License

See LICENSE file for details.