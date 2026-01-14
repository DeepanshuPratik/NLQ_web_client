import { Context, Next } from 'koa';
import { ZodSchema } from 'zod';

export const validateRequest =
  <T>(schema: ZodSchema<T>) =>
  async (ctx: Context, next: Next) => {
    try {
      const parsed = schema.parse({
        body: ctx.request.body,
        query: ctx.request.query,
        params: ctx.params,
      });

      // Attach validated data
      ctx.state.validated = parsed;

      await next();
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = {
        message: 'Validation failed',
        errors: err.errors ?? err.message,
      };
    }
  };
