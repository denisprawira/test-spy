# 9. Member and admin sign-in

There are two ways into the admin panel. Both open the same panel, with the same roles. Only the password is different.

| | Member sign-in | Admin sign-in |
|---|---|---|
| For | Employees | Admins, and a backup way in |
| Password | Their company account (in Supabase) | A password kept in Strapi |
| Who can use it | People granted on the **User access** page | People invited in **Settings → Users** |
| Address | `/api/supabase-login` | `/admin/auth/login?method=admin` |
| If Supabase is down | Doesn't work | Still works |

- **Signing in starts at the member sign-in.** Opening `/admin` while signed out goes there.
- **Each page links to the other:** "Sign in as an admin instead" and "Sign in as a member instead".
- **The choice is remembered in that browser tab.** After picking the admin sign-in, `/admin` keeps opening it until you close the tab or pick the member sign-in again.
- **If member sign-in isn't set up** (no `SUPABASE_URL`), `/admin` goes straight to the admin sign-in.
- **User access page:** in the admin panel's left menu (key icon), at `/admin/user-access`. There an admin decides which employees can use the member sign-in, and with which role.

The rest of this page is about the member sign-in.

## How it works

1. An admin opens **User access**, finds the person in the employee directory, and grants them a role. Strapi creates an admin account for them.
2. The person opens the member sign-in and types their company email and password: their Supabase account.
3. Strapi asks Supabase whether the password is right, then closes that Supabase session. Strapi keeps no Supabase session.
4. If the person was granted access, Strapi signs them in to the admin panel.

## Setup

1. **In Supabase:**
   - **Project Settings → API Keys:** copy the **Project URL** and the **anon** (or **publishable**) key. Never the `service_role` or secret key.
   - **Authentication → Sign In / Providers → Email:** keep **Confirm email** on. Strapi refuses unconfirmed emails.
   - Each person needs a Supabase account with an email and password, using the same email as in the employee directory.
   - If **CAPTCHA protection** is on, sign-ins from Strapi fail, because this page sends no CAPTCHA answer.
2. **In the `[cms]` section of the root `.env`:**

   ```sh
   SUPABASE_URL=https://<project-ref>.supabase.co
   SUPABASE_ANON_KEY=<anon or publishable key>
   SUPABASE_SEEDER_URL=https://<employee directory host>
   SUPABASE_SEEDER_API_KEY=<directory API key>
   ```

   Then run `pnpm env:sync && docker compose restart strapi`. On Railway, set the same 4 on the `cms` service.
3. **First run:** sign in to `/admin` as a Super Admin, open **User access**, click **Give access to all content** for each role you'll grant (for example Editor), then grant access to people.

## Using the User access page

You need Strapi's **Users: read** permission to see it. Super Admins have it.

- **Search** by first name, or type an email (anything with `@`). The filter shows active employees; pick **Resigned** or **Everyone** to see others.
- **Grant access:** pick a role. The person can then sign in. If they already have access, the button says **Change role**.
- **Revoke:** signs the person out at once and blocks them. Their account and edits stay. **Grant access** brings them back.
- **Give access to all content:** Strapi's Editor and Author roles start with no access to this project's content. Click this once per role. It adds create, read, update, delete and publish on every content type. To narrow it later: **Settings → Administration Panel → Roles**.

The page refuses to:

- grant access to someone who isn't in the directory, or who has resigned;
- change or revoke your own access;
- remove the last Super Admin.

Each action needs the matching Strapi permission: **Users: create and update** to grant, **Users: update** to revoke, **Roles: read** to see roles, and **Roles: update** for "Give access to all content".

## Good to know

- **Only granted people get in.** A Supabase account alone doesn't open the admin panel.
- **Resigning doesn't revoke access.** Revoke people yourself: filter by **Resigned** to find them.
- **Revoking is immediate.** The person is signed out on their next click.
- **Members have no admin password.** They use the member sign-in only, unless they set an admin password with "Forgot your password?".
- **Keep one Super Admin who uses the admin sign-in**, in case Supabase is down.
- **The directory key stays on the server.** The page only sees name, email, position, branch and status.
- **The anon key is public on purpose.** It gives no extra access.
- **Use HTTPS in production**, because passwords pass through Strapi on their way to Supabase. Railway gives you HTTPS.
- **Sign-in attempts are limited** to 5 per 5 minutes for each email and IP address.
- **Don't set `admin.auth.cookie.path` or `admin.auth.cookie.domain`** in `config/admin.ts`. Sign-ins then fail with "Could not open an admin session". If you must set them, update `startAdminSession` in the sign-in service.

## Problems

| You see | Fix |
|---|---|
| The member sign-in doesn't work, and you need to get in | Open `/admin/auth/login?method=admin` and use the admin sign-in |
| "This form expired" | The form is older than 30 minutes. Sign in again |
| "Member sign-in is not set up yet" | Set `SUPABASE_URL` and `SUPABASE_ANON_KEY`, then `pnpm env:sync && docker compose restart strapi` |
| "Too many sign-in attempts" | 5 tries in 5 minutes for that email and IP address. Wait a few minutes |
| "Too many sign-ins right now" | Supabase is limiting sign-ins. Wait a few minutes |
| "Wrong email or password" for a correct password | Their Supabase account may use only Google or magic links. Only email and password work here |
| "Your email address isn't confirmed yet" | They must confirm their email in Supabase, with the email Supabase sent them |
| "You don't have access to the admin panel yet" | Access wasn't granted, or their Supabase email differs from their directory email. Both must match |
| "Your access to the admin panel was revoked or blocked" | Grant access again on User access |
| "Could not reach the sign-in service" | Strapi can't reach Supabase. Check `SUPABASE_URL` and the server's internet connection. The Strapi log has the error |
| "The sign-in service refused the sign-in" | Supabase refused it: usually a wrong anon key, or CAPTCHA protection is on. The Strapi log has Supabase's error code |
| User access says "Set SUPABASE_SEEDER_URL and SUPABASE_SEEDER_API_KEY" | Set them, then `pnpm env:sync && docker compose restart strapi` |
| User access says "Could not load the employee directory" | The directory didn't answer, or refused the key. The Strapi log has the status |
| Signed in, but the admin panel shows no content | Their role has no content access. Use **Give access to all content** |
| The admin panel opens as someone else | An old "Remember me" login. Log out in the admin panel, then sign in again |

## Files

| File or folder | What it does |
|---|---|
| `apps/cms/src/api/supabase-login/` | The member sign-in: route, form handling, Supabase check, rate limit |
| `apps/cms/src/utils/supabase-login-page.ts` | The member sign-in page's HTML |
| `apps/cms/src/user-access/` | The User access API: directory client (`seeder.ts`), grant and revoke (`access.ts`), routes (`routes.ts`) |
| `apps/cms/src/admin/app.tsx`, `apps/cms/src/admin/pages/UserAccessPage.tsx` | The User access page and its menu entry, and the "Admin sign-in" wording on Strapi's login page |
| `apps/cms/src/admin/login-choice.ts` | Sends signed-out people to the member sign-in first, and adds the "Sign in as a member instead" link to the admin sign-in |
| `apps/cms/src/index.ts` | Registers the User access API |
| `apps/cms/config/supabase.ts` | Reads the 4 `SUPABASE_*` settings |

## Removing it

1. Delete `apps/cms/src/api/supabase-login/`, `apps/cms/src/user-access/`, `apps/cms/src/utils/supabase-login-page.ts`, `apps/cms/src/admin/app.tsx`, `apps/cms/src/admin/login-choice.ts`, `apps/cms/src/admin/pages/` and `apps/cms/config/supabase.ts`.
2. Remove the `registerUserAccessRoutes` call from `apps/cms/src/index.ts`, and the `SUPABASE_*` lines from the root `.env` and `.env.example`.
3. Optional: `docker compose exec strapi pnpm remove @strapi/design-system @strapi/icons`. Strapi itself still uses them.
4. Admin users created by **Grant access** stay. Remove them in **Settings → Administration Panel → Users** if you want.
