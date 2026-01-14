import Router from 'koa-router';
import { Context } from 'koa';
import nlqApiClient from '../services/nlqApiService';
import { authMiddleware } from '../middleware/authMiddleware';

const router = new Router();

// Protected route
router.post('/query', authMiddleware, async (ctx: Context) => {
  try {
    const {
      natural_language_query,
      provider_selected,
      model_selected,
    } = ctx.request.body as {
      natural_language_query: string;
      provider_selected: string;
      model_selected: string;
    };

    // User identity injected by authMiddleware
    const { organizationId } = ctx.state.user;
    if (!organizationId) {
      ctx.status = 403;
      ctx.body = { message: 'Organization access missing.' };
      return;
    }
    // Server-to-server call to Python backend
    const response = await nlqApiClient.post('/api/v1/nlq/query', {
      natural_language_query,
      provider_selected,
      model_selected,
      organization_id: organizationId,
    });

    ctx.body = response.data;
    ctx.status = 200;
  } catch (error: any) {
    ctx.status = error.response?.status || 500;
    ctx.body =
      error.response?.data || { message: 'An internal error occurred' };
  }
});

export default router;