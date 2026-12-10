/**
 * Two ways to sign in, with links between them:
 * - "Member sign-in" (/api/supabase-login): employees, with their company (Supabase) account. The default.
 * - "Admin sign-in" (Strapi's own login page): admins, with a password kept in Strapi.
 *
 * - When Strapi shows its login form, the browser goes to the member sign-in instead, unless the
 *   person chose the admin sign-in in this tab.
 * - The member page links to /admin/auth/login?method=admin to choose it. The choice is kept in
 *   sessionStorage, so it lasts until the tab closes or the person picks the member sign-in again.
 * - The admin sign-in then gets a "Sign in as a member instead" link under "Forgot your
 *   password?", unless the member page said member sign-in isn't set up (`members=off`).
 *
 * The check waits until the login form is on screen: on a new Strapi with no admin yet, Strapi
 * passes through /auth/login on its way to "create the first admin", which must keep working.
 * Signed-in people never reach /auth/login: Strapi restores their session from a cookie.
 */
const MEMBER_LOGIN_PATH = '/api/supabase-login';
const CHOICE_KEY = 'admin-login-method';
const LINK_ID = 'member-login-link';

type Choice = 'admin' | 'admin-only';

const readChoiceFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('method') !== 'admin') return;
  const choice: Choice = params.get('members') === 'off' ? 'admin-only' : 'admin';
  sessionStorage.setItem(CHOICE_KEY, choice);
};

const addMemberLink = (forgotPassword: HTMLAnchorElement) => {
  // A copy of Strapi's "Forgot your password?" link, so it looks the same in light and dark mode.
  // The copy has no React click handler, so clicking it is a normal page load.
  const link = forgotPassword.cloneNode(true) as HTMLAnchorElement;
  link.id = LINK_ID;
  link.href = MEMBER_LOGIN_PATH;
  link.removeAttribute('aria-current');
  let label: Element = link;
  while (label.firstElementChild) label = label.firstElementChild;
  label.textContent = 'Sign in as a member instead';
  link.addEventListener('click', () => sessionStorage.removeItem(CHOICE_KEY));

  const row = document.createElement('div');
  row.style.cssText = 'display:flex;justify-content:center;padding-top:8px';
  row.append(link);
  // Below the row that holds "Forgot your password?".
  (forgotPassword.closest('main > *') ?? forgotPassword).after(row);
};

let leaving = false;

const onPageChange = () => {
  if (leaving || !/\/auth\/login\/?$/.test(window.location.pathname)) return;
  const forgotPassword = document.querySelector<HTMLAnchorElement>('a[href$="/auth/forgot-password"]');
  if (!forgotPassword) return; // The login form isn't on screen (yet).

  const choice = sessionStorage.getItem(CHOICE_KEY);
  if (choice !== 'admin' && choice !== 'admin-only') {
    leaving = true;
    window.location.replace(MEMBER_LOGIN_PATH);
  } else if (choice === 'admin' && !document.getElementById(LINK_ID)) {
    addMemberLink(forgotPassword);
  }
};

export const setUpLoginChoice = () => {
  readChoiceFromUrl();
  // The admin panel changes pages without reloading, so watch the page instead of the URL.
  new MutationObserver(onPageChange).observe(document.body, { childList: true, subtree: true });
  onPageChange();
};
