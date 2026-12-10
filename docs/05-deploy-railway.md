# 5. Deploy to Railway

One Railway project with three services:

| Service | What it is | Built from |
|---|---|---|
| `Postgres` | The database | Railway's PostgreSQL |
| `cms` | Strapi, with its photos on a volume | `apps/cms`, settings in `apps/cms/railway.json` |
| `web` | The website | `apps/web`, settings in `apps/web/railway.json` |

```mermaid
flowchart LR
  visitor["Visitor"] --> web["web<br/>Next.js"]
  editor["Editor"] -->|/admin| cms["cms<br/>Strapi"]
  web -->|"API and photos"| cms
  cms --> pg[("Postgres")]
  cms --> vol[/"volume<br/>/app/public/uploads"/]
```

Railway doesn't read your `.env`. You set each service's variables in its dashboard, as shown below. What each one means: [3. Environment variables](03-env-variables.md).

## Before you start

- **The repo root must be one git repo on GitHub.** Today it isn't: only `apps/web` has its own `.git`. Fold that into one repo first, or delete `apps/web/.git`. Otherwise GitHub gets no website code.
- **Have your content ready locally.** Step 3 copies it. If Strapi is empty, run `pnpm seed` first ([4. Fill Strapi with content](04-seed-content.md)).

## Step 1. Database

**New Project → Empty project**, then **+ New → Database → PostgreSQL**. Keep the name `Postgres`: the variables below use it.

## Step 2. Strapi (`cms`)

1. **+ New → GitHub Repo**, pick the repo, and rename the service to `cms`.
2. **Settings → Source → Root Directory:** `/apps/cms`
3. **Settings → Config-as-code → Railway config file:** `/apps/cms/railway.json`. Railway doesn't look inside the root directory for it.
4. **Variables → Raw Editor**, paste:

   ```sh
   NODE_ENV=production
   PUBLIC_URL=https://${{RAILWAY_PUBLIC_DOMAIN}}
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   ```

   Then add the 6 secrets underneath. Make new ones with the command in [The 6 secrets](03-env-variables.md#the-6-secrets), never your local ones. Optional: the 4 `SUPABASE_*` variables, for the [member sign-in](09-supabase-admin-login.md).
5. **Volume:** right-click the service → **Attach volume**, mount path `/app/public/uploads`. Photos are saved there, so they survive redeploys.
6. **Settings → Networking → Generate Domain**
7. Deploy. When it's up, open `https://<cms domain>/admin` **right away** and create the first admin. Until you do, anyone who opens that page can.

## Step 3. Copy your local content

1. In the **Railway** admin panel: **Settings → Transfer Tokens → Create new transfer token**, type **Push**. Copy it.
2. With your local Strapi running, in the repo root:

   ```sh
   docker compose exec strapi pnpm strapi transfer --to https://<cms domain>/admin --to-token <token>
   ```

   This **replaces** everything on the Railway Strapi with your local content and photos, which is fine on a new one. Admin users and API tokens are not copied.
3. In the Railway admin panel: **Settings → Users & Permissions → Roles → Public**. Check that `find` and `findOne` are ticked for Colour, Collection, Shop category, Product and Lookbook, and `find` for Site setting, Home page and About page. Without them the website gets `403` errors.

## Step 4. Website (`web`)

1. **+ New → GitHub Repo**, the same repo, and rename the service to `web`.
2. Leave **Root Directory** empty. The website installs from the repo root.
3. **Settings → Config-as-code → Railway config file:** `/apps/web/railway.json`
4. **Variables → Raw Editor**, paste:

   ```sh
   CMS_URL=https://${{cms.RAILWAY_PUBLIC_DOMAIN}}/api
   CMS_MEDIA_URL=https://${{cms.RAILWAY_PUBLIC_DOMAIN}}/uploads/
   ```

5. **Settings → Networking → Generate Domain**, then deploy.

The website's build loads every page from Strapi, so `cms` must be up before `web` builds.

## After that

- **Code:** every push to GitHub redeploys both services. To redeploy only what changed, set **Settings → Watch Paths** to `/apps/cms/**` on `cms` and `/apps/web/**` on `web`.
- **Content:** edit at `https://<cms domain>/admin` and publish. The website shows it within about a minute.
- **Variables:** changing one redeploys that service. Your local `.env` is separate.

## Problems

| You see | Fix |
|---|---|
| The `web` build fails with "Cannot reach Strapi" | `cms` isn't up yet, or `CMS_URL` is wrong. Deploy `cms` first, then redeploy `web` |
| The website shows errors, and the `web` log has `403` | Public role permissions are missing. See step 3.3 |
| Admin login fails, or the log says "Cannot send secure cookie over unencrypted connection" | `NODE_ENV=production` is missing on `cms` |
| Photos disappear after a redeploy | The volume isn't attached, or not at `/app/public/uploads` |
| Photos fail with "hostname is not configured" | `CMS_MEDIA_URL` is wrong. Fix it, then redeploy `web` |
| `cms` fails while installing packages | Strapi's lockfile must match pnpm 12.28.0. Install Strapi packages inside Docker only ([2. Run it on your computer](02-run-locally.md#rules)) |
