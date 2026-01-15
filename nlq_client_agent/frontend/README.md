# NLQ Client Agent Frontend

A modern React-based dashboard for the NLQ (Natural Language Query) Client Agent with Google OAuth authentication, query building, and permission management.

## Features

### 🔐 Authentication
- **Google OAuth Login**: Secure authentication via Google
- **Development Bypass**: Quick login option for development
- **Token Management**: JWT token handling with automatic refresh

### 🎯 Dashboard
- **Profile Management**: View user information and organization details
- **Permission Display**: Database access permissions with role-based visibility
- **Query Builder**: Natural language to SQL conversion interface
- **Saved Queries**: Store and manage frequently used queries

### 🎨 Modern UI
- **Tailwind CSS**: Clean, responsive design
- **Headless UI**: Accessible components
- **Heroicons**: Beautiful icon set
- **Dark Mode Ready**: Prepared for theme switching

## Architecture

```
Frontend (React + TypeScript)
├── Authentication Layer
│   ├── Google OAuth
│   └── Development Bypass
├── Context Management
│   ├── AuthContext (User state)
│   └── ConfigContext (Feature flags)
├── API Service Layer
│   ├── Real API calls
│   └── Mock data support
└── Components
    ├── Login
    ├── Dashboard
    ├── QueryBuilder
    └── Permission Views
```

## Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

```bash
cd nlq_client_agent/frontend
npm install
```

### Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Configure your environment:

```env
# API Configuration
REACT_APP_API_BASE_URL=http://localhost:4000
REACT_APP_USE_MOCK_ENDPOINTS=true
REACT_APP_BYPASS_GOOGLE_AUTH=true

# Google OAuth (for production)
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# Feature Flags
REACT_APP_ENABLE_QUERY_BUILDER=true
REACT_APP_ENABLE_SAVED_QUERIES=true
REACT_APP_ENABLE_PERMISSIONS=true
```

### Development

```bash
npm start
```

The app will be available at `http://localhost:3000`

### Production Build

```bash
npm run build
```

## User Roles & Permissions

### Role Hierarchy

1. **Admin**: Full access to all tables and operations
2. **Developer**: Read access + Write permissions (no DELETE)
3. **User**: Read-only access to specific tables

### Permission Structure

```typescript
{
  table: 'users' | 'products' | '*',
  actions: ['select', 'insert', 'update', 'delete'],
  conditions: 'id = current_user_id() OR is_admin = true'
}
```

### Example Permissions by Role

#### Admin:
```json
{
  "table": "*",
  "actions": ["select", "insert", "update", "delete"],
  "conditions": null
}
```

#### Developer:
```json
{
  "table": "products",
  "actions": ["select", "insert", "update"],
  "conditions": null
}
```

#### User:
```json
{
  "table": "orders",
  "actions": ["select"],
  "conditions": "user_id = current_user_id()"
}
```

## Query Builder Features

### Natural Language Processing
- **Type-Safe Input**: Validates user input
- **Context Awareness**: Uses database schema for better queries
- **Error Handling**: Clear error messages and suggestions

### SQL Generation
- **Syntax Highlighting**: Beautiful code display
- **Token Tracking**: Monitor API usage
- **Execution Support**: Run queries directly from interface

### Query Management
- **Save & Organize**: Store queries with descriptions and tags
- **Public/Private**: Control query visibility
- **Search & Filter**: Find saved queries quickly

## Mock Data Development

### Mock Users Available
- **John Doe** (`john.doe@acme.com`): Developer role
- **Jane Smith** (`jane.smith@acme.com`): Admin role  
- **Bob Johnson** (`bob.johnson@acme.com`): User role

### Mock Database Schema
- **6 tables**: users, products, categories, orders, order_items, analytics
- **Realistic data**: Sample rows and relationships
- **Row counts**: Table size information

### Feature Flags

```env
# Toggle mock data
REACT_APP_USE_MOCK_ENDPOINTS=true

# Bypass Google auth for development
REACT_APP_BYPASS_GOOGLE_AUTH=true
```

## Component Structure

### Authentication Flow
```
App.tsx
├── ConfigProvider
│   └── Feature flags + API config
└── AuthProvider
    ├── Login.tsx (if not authenticated)
    └── Dashboard.tsx (if authenticated)
```

### Dashboard Tabs
```
Dashboard
├── Profile (user info + org details)
├── Permissions (database access)
├── Query Builder (NLQ → SQL)
└── Saved Queries (query library)
```

## API Integration

### Service Layer
```typescript
class ApiService {
  // Authentication
  async loginWithGoogle(token: string)
  async getCurrentUser()
  
  // User & Organization  
  async getUserProfile()
  async getUserPermissions()
  
  // Query Management
  async generateQuery(request: QueryRequest)
  async executeQuery(sql: string)
  async getSavedQueries()
  async saveQuery(query: SavedQuery)
  
  // Schema Management
  async getDatabaseSchema()
}
```

### Mock vs Real Endpoints
```typescript
// Automatic switching based on feature flag
if (useMockEndpoints) {
  return this.mockMethod();
} else {
  return axios.get('/api/v1/endpoint');
}
```

## Security Features

### Token Management
- **JWT Storage**: LocalStorage with secure defaults
- **Auto-logout**: Token expiration handling
- **Request Interceptors**: Automatic token attachment

### Permission-Based UI
- **Role Visibility**: Components shown/hidden by role
- **Action Restrictions**: Buttons disabled based on permissions
- **Data Filtering**: Results filtered by user access

## Development Tools

### Environment Switching
```bash
# Development with mocks
REACT_APP_USE_MOCK_ENDPOINTS=true
REACT_APP_BYPASS_GOOGLE_AUTH=true

# Production-like
REACT_APP_USE_MOCK_ENDPOINTS=false
REACT_APP_BYPASS_GOOGLE_AUTH=false
```

### Mock Data Editing
Edit `src/services/api.ts` mock methods:
- `mockUsers`: User profiles and roles
- `mockPermissions`: Database access rules
- `mockSavedQueries`: Sample saved queries
- `mockDatabaseSchema`: Table structures

## Styling Guide

### Tailwind CSS Classes
- **Primary Blue**: `bg-blue-600`, `text-blue-600`
- **Success Green**: `bg-green-100`, `text-green-800`
- **Warning Yellow**: `bg-yellow-50`, `text-yellow-800`
- **Error Red**: `bg-red-100`, `text-red-800`

### Component Patterns
```jsx
// Card component
<div className="bg-white rounded-lg shadow p-6">
  
// Button primary
<button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
  
// Input field  
<input className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
```

## Production Deployment

### Environment Setup
```env
REACT_APP_USE_MOCK_ENDPOINTS=false
REACT_APP_BYPASS_GOOGLE_AUTH=false
REACT_APP_GOOGLE_CLIENT_ID=your-production-client-id
REACT_APP_API_BASE_URL=https://your-api-domain.com
```

### Build Process
```bash
# Create optimized build
npm run build

# Test production build locally
serve -s build

# Deploy to your hosting provider
# (Netlify, Vercel, AWS S3, etc.)
```

## Troubleshooting

### Common Issues

**Google Login Not Working**
```env
# Check these settings:
REACT_APP_GOOGLE_CLIENT_ID=correct-client-id
REACT_APP_BYPASS_GOOGLE_AUTH=false
```

**API Calls Failing**
```env
# Verify backend is running
REACT_APP_API_BASE_URL=http://localhost:4000

# Check CORS settings in backend
ALLOWED_ORIGINS=http://localhost:3000
```

**Mock Data Not Loading**
```env
# Ensure mock endpoints enabled
REACT_APP_USE_MOCK_ENDPOINTS=true

# Check backend mock flag
USE_MOCK_ENDPOINTS=true
```

## Contributing

### Adding New Features
1. Add TypeScript types to `src/types/index.ts`
2. Implement API methods in `src/services/api.ts`
3. Create components in `src/components/`
4. Add routing in `App.tsx`
5. Update environment variables if needed

### Code Style
- Use TypeScript strictly
- Follow React functional component patterns
- Use Tailwind CSS for styling
- Implement proper error handling
- Add loading states for async operations

## License

See LICENSE file for details.