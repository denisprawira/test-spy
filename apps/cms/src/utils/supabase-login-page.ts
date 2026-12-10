import { randomBytes } from 'node:crypto';
import type { Core } from '@strapi/strapi';

type Context = Parameters<Core.ControllerHandler>[0];

export const LOGIN_PATH = '/api/supabase-login';
// This page is the "Member sign-in" (a Supabase account). The "Admin sign-in" is Strapi's own login,
// with an admin password. `method=admin` tells the admin panel not to send the person back here
// (see src/admin/login-choice.ts); `members=off` also hides its link to this page.
export const ADMIN_LOGIN_PATH = '/admin/auth/login?method=admin';
export const ADMIN_ONLY_LOGIN_PATH = `${ADMIN_LOGIN_PATH}&members=off`;
export const CSRF_COOKIE = 'supabase_login_csrf';
const CSRF_MAX_AGE_MS = 30 * 60 * 1000;

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

type PageOptions = { email?: string; error?: string };

/**
 * Sends the sign-in form. Each form gets a fresh CSRF token, also kept in a signed,
 * same-site cookie that the POST handler compares it with.
 */
export const sendLoginPage = (ctx: Context, status: number, { email = '', error }: PageOptions = {}): void => {
  const csrfToken = randomBytes(32).toString('base64url');
  ctx.cookies.set(CSRF_COOKIE, csrfToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: ctx.request.secure,
    path: LOGIN_PATH,
    maxAge: CSRF_MAX_AGE_MS,
    signed: true,
    overwrite: true,
  });
  ctx.status = status;
  ctx.set('Cache-Control', 'no-store');
  ctx.set('X-Robots-Tag', 'noindex');
  ctx.type = 'html';
  ctx.body = renderLoginPage(csrfToken, email, error);
};

// No scripts: the page works under Strapi's default Content-Security-Policy.
const renderLoginPage = (csrfToken: string, email: string, error?: string): string => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Member sign-in</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f6f9; color: #32324d; font: 16px/1.5 system-ui, sans-serif; }
  main { box-sizing: border-box; width: min(100% - 32px, 420px); padding: 40px 32px; border-radius: 8px; background: #fff; box-shadow: 0 1px 4px rgba(33, 33, 52, 0.1); }
  h1 { margin: 0 0 4px; font-size: 1.5rem; }
  .lead { margin: 0 0 24px; color: #666687; }
  label { display: block; margin: 16px 0 4px; font-size: 0.875rem; font-weight: 600; }
  input { box-sizing: border-box; width: 100%; padding: 10px 12px; border: 1px solid #dcdce4; border-radius: 4px; font: inherit; }
  input:focus { outline: 2px solid #4945ff; outline-offset: 1px; }
  button { width: 100%; margin-top: 24px; padding: 10px; border: 0; border-radius: 4px; background: #4945ff; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  button:hover { background: #271fe0; }
  .error { margin: 0 0 8px; padding: 12px; border: 1px solid #f5c0b8; border-radius: 4px; background: #fcecea; color: #b72b1a; }
  .alt { margin: 24px 0 0; font-size: 0.875rem; text-align: center; }
  a { color: #4945ff; }
</style>
</head>
<body>
<main>
  <h1>Member sign-in</h1>
  <p class="lead">Use your company email and password.</p>
  ${error ? `<div class="error" role="alert">${escapeHtml(error)}</div>` : ''}
  <form method="post" action="${LOGIN_PATH}">
    <input type="hidden" name="csrf" value="${csrfToken}">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="username" required value="${escapeHtml(email)}"${email ? '' : ' autofocus'}>
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required${email ? ' autofocus' : ''}>
    <button type="submit">Sign in</button>
  </form>
  <p class="alt"><a href="${ADMIN_LOGIN_PATH}">Sign in as an admin instead</a></p>
</main>
</body>
</html>`;
