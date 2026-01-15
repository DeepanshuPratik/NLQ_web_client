import Router from 'koa-router';
import { Context } from 'koa';
import { mockUsers, mockPermissions, mockOrganizations, mockSavedQueries, mockDatabaseSchema, getUserByEmail, getUserPermissions, getOrganizationById } from '../mocks/data';

const router = new Router();

// Auth endpoints
router.post('/google', async (ctx: Context) => {
  try {
    const { token } = ctx.request.body as { token: string };
    
    if (!token) {
      ctx.status = 400;
      ctx.body = { error: 'Token is required' };
      return;
    }

    // Mock Google token validation - in real app, validate with Google
    let mockUser;
    
    console.log('Backend received token:', token);
    
    if (token === 'john.doe@acme.com') {
      mockUser = mockUsers[0]; // John Doe - developer
    } else if (token === 'jane.smith@acme.com') {
      mockUser = mockUsers[1]; // Jane Smith - admin
    } else if (token === 'bob.johnson@acme.com') {
      mockUser = mockUsers[2]; // Bob Johnson - user
    } else {
      // Default to first user for any other token
      console.log('Unknown token, defaulting to first user:', token);
      mockUser = mockUsers[0];
    }

    const jwtToken = `mock-jwt-${Date.now()}-${mockUser.id}`;

    ctx.body = {
      token: jwtToken,
      user: {
        ...mockUser,
        permissions: getUserPermissions(mockUser.id, mockUser.role)
      }
    };
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Authentication failed', message: error.message };
  }
});

router.get('/me', async (ctx: Context) => {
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
    const user = mockUsers.find(u => u.id === userId);
    
    if (!user) {
      ctx.status = 404;
      ctx.body = { error: 'User not found' };
      return;
    }

    ctx.body = {
      ...user,
      permissions: getUserPermissions(user.id, user.role)
    };
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to get user', message: error.message };
  }
});

export default router;