import jwt from 'jsonwebtoken';
import { Context, Next } from 'koa';
import * as HttpResponse from '../utils/http-response';
import { AuthenticatedUser } from '../types/nlq';

interface JwtPayload {
  userId: string;
  role: string;
  organizationId?: string;
  email?: string;
}

// This middleware protects routes in THIS (Node.js) application.
export const authMiddleware = async (ctx: Context, next: Next) => {
  const authHeader = ctx.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return HttpResponse.Unauthorized(ctx, 'Authentication token required.');
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return HttpResponse.Unauthorized(ctx, 'Authentication token required.');
  }

  // Verify the token using the Node.js backend's secret
  try {
    const decoded = jwt.verify(token, process.env.CLIENT_JWT_SECRET!) as JwtPayload;
    
    // Create a properly typed user object
    const user: AuthenticatedUser = {
      userId: decoded.userId,
      organizationId: decoded.organizationId || '',
      email: decoded.email,
      role: decoded.role
    };

    // Validate required fields
    if (!user.userId) {
      return HttpResponse.Unauthorized(ctx, 'Invalid token: missing userId');
    }

    // Attach the decoded payload to Koa's state
    ctx.state.user = user;
    
    await next();
  } catch (err: any) {
    console.error('JWT verification error:', err);
    let errorMessage = 'Invalid or expired token';
    
    if (err.name === 'TokenExpiredError') {
      errorMessage = 'Token has expired';
    } else if (err.name === 'JsonWebTokenError') {
      errorMessage = 'Invalid token format';
    } else if (err.name === 'NotBeforeError') {
      errorMessage = 'Token not active yet';
    }
    
    return HttpResponse.Unauthorized(ctx, errorMessage);
  }
};

// Optional: Admin role middleware
export const adminMiddleware = async (ctx: Context, next: Next) => {
  const user = ctx.state.user as AuthenticatedUser;
  
  if (!user || user.role !== 'admin') {
    return HttpResponse.Forbidden(ctx, 'Admin access required');
  }
  
  await next();
};