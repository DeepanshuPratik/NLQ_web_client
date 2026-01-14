import Router from 'koa-router';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import nlqApiClient from '../services/nlqApiService'; 
import { Context } from 'koa';

const router = new Router({ prefix: '/api/auth' });

// This endpoint is the public entry point for users logging in from the React app.
router.post('/google-login', async (ctx: Context) => {  try {
    const { id_token, access_code } = ctx.request.body as {
      id_token: string;
      access_code?: string;
    };

    if (!id_token) {
      ctx.status = 400;
      ctx.body = { message: 'Google ID token is required.' };
      return;
    }

    // 1. Forward the login request to the secure Python backend.
    // The access_code is sent as a query parameter, as in your Python API.
    const pythonAuthResponse = await nlqApiClient.post(
      `/api/v1/auth/google-login?access_code=${access_code || ''}`,
      { id_token }
    );

    // 2. The Python backend returns its own tokens. We don't need them, but we need the user info.
    // Let's assume the Python API will also return user details upon successful login.
    // If not, we'd need another call to a '/me' endpoint.
    // For now, let's decode the token it gave us to get the user ID.
    const pythonAccessToken = pythonAuthResponse.data.access_token;
    const decodedPayload: any = jwt.decode(pythonAccessToken);
    
    if (!decodedPayload || !decodedPayload.user_id) {
      ctx.status = 500;
      ctx.body = {
        message: 'Failed to retrieve user details from auth service.',
      };
      return;
    }

    // 3. Create OUR OWN JWT for the client-side session.
    // This token is what our React app will use.
    const clientSessionPayload = {
      userId: decodedPayload.user_id,
      role: decodedPayload.role,
      organizationId: decodedPayload.organization_id,
      // You can add more info here if the Python token provides it.
    };

    const clientAccessToken = jwt.sign(
      clientSessionPayload,
      process.env.CLIENT_JWT_SECRET!, // A DIFFERENT secret from the Python backend's secret
      { expiresIn: '1h' }
    );

    // 4. Send our session token back to the React client.
    ctx.status = 200;
    ctx.body = {
      message: 'Login successful',
      accessToken: clientAccessToken,
    };

  } catch (error: any) {
    console.error("Login failed:", error.response?.data || error.message);
    // Forward the error message from the Python API to the client for better UX
    ctx.status = error.response?.status || 500;
    ctx.body = {
      message:
        error.response?.data?.detail ||
        'An internal server error occurred during login.',
    };
  }
});

export default router;