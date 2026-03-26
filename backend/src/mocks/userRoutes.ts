import Router from 'koa-router';
import { Context } from 'koa';
import { mockUsers, mockPermissions, mockOrganizations, getOrganizationById } from '../mocks/data';

const router = new Router({prefix: '/api/v1/user'});

// User profile endpoint
router.get('/profile', async (ctx: Context) => {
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

    const organization = getOrganizationById(user.organizationId);
    if (!organization) {
      ctx.status = 404;
      ctx.body = { error: 'Organization not found' };
      return;
    }

    ctx.body = {
      user: {
        ...user,
        permissions: mockPermissions.filter(p => 
          user.role === 'admin' ? p.table === '*' : p.table !== '*'
        )
      },
      organization
    };
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to get user profile', message: error.message };
  }
});

// User permissions endpoint
router.get('/permissions', async (ctx: Context) => {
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

    const permissions = mockPermissions.filter(p => 
      user.role === 'admin' ? p.table === '*' : p.table !== '*'
    );

    ctx.body = permissions;
  } catch (error: any) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to get permissions', message: error.message };
  }
});

export default router;