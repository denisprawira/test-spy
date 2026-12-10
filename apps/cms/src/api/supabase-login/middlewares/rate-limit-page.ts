import type { Core } from '@strapi/strapi';
import { sendLoginPage } from '../../../utils/supabase-login-page';

/**
 * Runs before admin::rateLimit on the sign-in POST. When that limiter refuses a request,
 * shows the sign-in form with a message instead of Strapi's JSON error.
 */
export default (): Core.MiddlewareHandler => async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    if (!(error instanceof Error) || error.name !== 'RateLimitError') throw error;
    const body = (ctx.request.body ?? {}) as Record<string, unknown>;
    sendLoginPage(ctx, 429, {
      email: typeof body.email === 'string' ? body.email : '',
      error: 'Too many sign-in attempts. Wait a few minutes and try again.',
    });
  }
};
