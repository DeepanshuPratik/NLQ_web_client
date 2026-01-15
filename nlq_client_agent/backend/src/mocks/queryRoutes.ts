import Router from 'koa-router';
import { Context } from 'koa';
import { mockSavedQueries, mockDatabaseSchema } from '../mocks/data';
import { SaveQueryRequest } from '../types/nlq';

const router = new Router({prefix: '/api/v1/queries'});

// Get saved queries
router.get('/saved', async (ctx: Context) => {
  try {
    const authHeader = ctx.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ctx.status = 401;
      ctx.body = { error: 'No valid token provided' };
      return;
    }

    const token = authHeader.substring(7);
    
    // Extract user ID from mock token
    const userIdMatch = token.match(/mock-jwt-\d+-(\d+)/);
    if (!userIdMatch) {
      ctx.status = 401;
      ctx.body = { error: 'Invalid token format' };
      return;
    }

    const userId = userIdMatch[1];
    
    // Return public queries + user's private queries
    const userQueries = mockSavedQueries.filter(q => 
      q.isPublic || q.userId === userId
    );

    ctx.body = userQueries;
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to get saved queries', message: error.message };
  }
});

// Save query
router.post('/save', async (ctx: Context) => {
  try {
    const authHeader = ctx.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ctx.status = 401;
      ctx.body = { error: 'No valid token provided' };
      return;
    }

    const token = authHeader.substring(7);
    
    // Extract user ID from mock token
    const userIdMatch = token.match(/mock-jwt-\d+-(\d+)/);
    if (!userIdMatch) {
      ctx.status = 401;
      ctx.body = { error: 'Invalid token format' };
      return;
    }

    const userId = userIdMatch[1];
    const queryData = ctx.request.body as SaveQueryRequest;

    const newQuery = {
      id: String(Date.now()),
      name: queryData.name || 'Untitled Query',
      description: queryData.description || '',
      naturalLanguageQuery: queryData.naturalLanguageQuery || '',
      generatedSQL: queryData.generatedSQL || '',
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublic: queryData.isPublic || false,
      tags: queryData.tags || []
    };

    // In a real app, this would be saved to database
    ctx.status = 201;
    ctx.body = newQuery;
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to save query', message: error.message };
  }
});

// Delete query
router.delete('/:queryId', async (ctx: Context) => {
  try {
    const authHeader = ctx.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ctx.status = 401;
      ctx.body = { error: 'No valid token provided' };
      return;
    }

    const token = authHeader.substring(7);
    
    // Extract user ID from mock token
    const userIdMatch = token.match(/mock-jwt-\d+-(\d+)/);
    if (!userIdMatch) {
      ctx.status = 401;
      ctx.body = { error: 'Invalid token format' };
      return;
    }

    const userId = userIdMatch[1];
    const queryId = ctx.params.queryId;

    // In a real app, check if user owns the query or is admin
    const query = mockSavedQueries.find(q => q.id === queryId);
    
    if (!query) {
      ctx.status = 404;
      ctx.body = { error: 'Query not found' };
      return;
    }

    if (query.userId !== userId) {
      ctx.status = 403;
      ctx.body = { error: 'Not authorized to delete this query' };
      return;
    }

    // In a real app, this would delete from database
    ctx.status = 204;
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to delete query', message: error.message };
  }
});

// Database schema
router.get('/current', async (ctx: Context) => {
  try {
    const authHeader = ctx.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ctx.status = 401;
      ctx.body = { error: 'No valid token provided' };
      return;
    }

    // In a real app, this would extract from actual database
    ctx.body = mockDatabaseSchema;
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to get database schema', message: error.message };
  }
});

// Query execution
router.post('/execute', async (ctx: Context) => {
  try {
    const authHeader = ctx.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ctx.status = 401;
      ctx.body = { error: 'No valid token provided' };
      return;
    }

    const token = authHeader.substring(7);
    
    // Extract user ID from mock token
    const userIdMatch = token.match(/mock-jwt-\d+-(\d+)/);
    if (!userIdMatch) {
      ctx.status = 401;
      ctx.body = { error: 'Invalid token format' };
      return;
    }

    const { sql } = ctx.request.body as { sql: string };

    if (!sql) {
      ctx.status = 400;
      ctx.body = { error: 'SQL query is required' };
      return;
    }

    // Mock query execution based on SQL content
    let result = [];
    
    if (sql.toLowerCase().includes('users')) {
      result = [
        { id: 1, name: 'John Doe', email: 'john.doe@acme.com', status: 'active', created_at: '2024-01-15T10:30:00Z' },
        { id: 2, name: 'Jane Smith', email: 'jane.smith@acme.com', status: 'active', created_at: '2024-01-10T14:22:00Z' },
        { id: 3, name: 'Bob Johnson', email: 'bob.johnson@acme.com', status: 'active', created_at: '2024-01-08T11:30:00Z' }
      ];
    } else if (sql.toLowerCase().includes('products')) {
      result = [
        { id: 1, name: 'Laptop Pro', price: 1299.99, category_id: 1, stock_count: 45, is_active: true },
        { id: 2, name: 'Wireless Mouse', price: 29.99, category_id: 1, stock_count: 120, is_active: true },
        { id: 3, name: 'Mechanical Keyboard', price: 89.99, category_id: 1, stock_count: 67, is_active: true },
        { id: 4, name: 'Office Chair', price: 299.99, category_id: 2, stock_count: 15, is_active: true }
      ];
    } else if (sql.toLowerCase().includes('orders')) {
      result = [
        { id: 1, user_id: 1, order_number: 'ORD-001', total_amount: 1419.97, status: 'delivered', created_at: '2024-01-18T16:45:00Z' },
        { id: 2, user_id: 2, order_number: 'ORD-002', total_amount: 389.98, status: 'shipped', created_at: '2024-01-19T11:30:00Z' },
        { id: 3, user_id: 3, order_number: 'ORD-003', total_amount: 29.99, status: 'processing', created_at: '2024-01-20T09:15:00Z' }
      ];
    } else {
      result = [{ message: 'Query executed successfully', rows_affected: Math.floor(Math.random() * 100) }];
    }

    ctx.body = result;
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Query execution failed', message: error.message };
  }
});

export default router;