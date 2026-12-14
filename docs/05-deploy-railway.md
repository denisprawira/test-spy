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

Photos are kept on a volume on `cms`. To keep them in MinIO instead, add it in [step 1b](#step-1b-minio-optional).

Railway doesn't read your `.env`. You set each service's variables in its dashboard, as shown below. What each one means: [3. Environment variables](03-env-variables.md).

## Before you start

- **The repo root must be one git repo on GitHub.** Today it isn't: only `apps/web` has its own `.git`. Fold that into one repo first, or delete `apps/web/.git`. Otherwise GitHub gets no website code.
- **Have your content ready locally.** Step 3 copies it. If Strapi is empty, run `pnpm seed` first ([4. Fill Strapi with content](04-seed-content.md)).

## Step 1. Database

**New Project → Empty project**, then **+ New → Database → PostgreSQL**. Keep the name `Postgres`: the variables below use it.

## Step 1b. MinIO (optional)

Skip this step to keep photos on the volume (step 2.5).

1. **+ New → Template**, search **MinIO**, and deploy the one at `railway.com/deploy/minio`. It adds two services: `Bucket` (the storage, with its own volume) and `Console` (a web page to browse the files). Keep the name `Bucket`: the variables below use it.
2. The template makes no bucket. Create one and let anyone read its photos. Docker must be running on your computer. Copy `MINIO_PUBLIC_ENDPOINT`, `MINIO_ROOT_USER` and `MINIO_ROOT_PASSWORD` from **Bucket → Variables** into:

   ```sh
   docker run --rm --entrypoint sh minio/mc -c '
   mc alias set railway <MINIO_PUBLIC_ENDPOINT> <MINIO_ROOT_USER> <MINIO_ROOT_PASSWORD> &&
   mc mb railway/spyderbilt &&
   mc anonymous set download railway/spyderbilt'
   ```

   Without the last line, every photo fails with `403`.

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

   If you added MinIO in step 1b, also paste:

   ```sh
   MINIO_ENDPOINT=https://${{Bucket.MINIO_PUBLIC_HOST}}
   MINIO_ACCESS_KEY=${{Bucket.MINIO_ROOT_USER}}
   MINIO_SECRET_KEY=${{Bucket.MINIO_ROOT_PASSWORD}}
   MINIO_BUCKET=spyderbilt
   ```

   Strapi uploads to that address, and each photo's address is that plus the bucket: `https://<bucket domain>/spyderbilt/<file>`.
5. **Volume** (skip it if you use MinIO): right-click the service → **Attach volume**, mount path `/app/public/uploads`. Photos are saved there, so they survive redeploys.
6. **Settings → Networking → Generate Domain**
7. Deploy. When it's up, open `https://<cms domain>/admin` **right away** and create the first admin. Until you do, anyone who opens that page can.

## Step 3. Copy your local content

1. In the **Railway** admin panel: **Settings → Transfer Tokens → Create new transfer token**, type **Push**. Copy it.
2. With your local Strapi running, in the repo root:

   ```sh
   pnpm cms strapi transfer --to https://<cms domain>/admin --to-token <token>
   ```

   This **replaces** everything on the Railway Strapi with your local content and photos, which is fine on a new one. Admin users and API tokens are not copied. With MinIO, the photos go into the bucket.
3. Nothing to tick for read access: Strapi lets the Public role read the 8 content types every time it starts (`apps/cms/src/utils/public-read.ts`). To check, open `https://<cms domain>/api/site-setting`. It should show the site settings, not `403` or `404`.

## Step 4. Website (`web`)

1. **+ New → GitHub Repo**, the same repo, and rename the service to `web`.
2. Leave **Root Directory** empty. The website installs from the repo root.
3. **Settings → Config-as-code → Railway config file:** `/apps/web/railway.json`
4. **Variables → Raw Editor**, paste:

   ```sh
   CMS_URL=https://${{cms.RAILWAY_PUBLIC_DOMAIN}}/api
   CMS_MEDIA_URL=https://${{cms.RAILWAY_PUBLIC_DOMAIN}}/uploads/
   ```

   With MinIO, the photos are in the bucket instead: `CMS_MEDIA_URL=https://${{Bucket.MINIO_PUBLIC_HOST}}/spyderbilt/`

5. **Settings → Networking → Generate Domain**, then deploy.

The website's build loads every page from Strapi, so `cms` must be up before `web` builds. It doesn't need content yet: with an empty Strapi the site still deploys, with a holding line on the home page and no products, until step 3 copies the content and `web` is redeployed.

## After that

- **Code:** `web` redeploys when a push changes `apps/web` or one of the root files its install and build read (`package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `turbo.json`). Those watch paths are in `apps/web/railway.json` and override the dashboard's. `cms` redeploys on every push; to limit it, set **Settings → Watch Paths** to `/apps/cms/**` on `cms`. If a push changed nothing watched, Railway skips the deploy ("No changes to watched files").
- **Content:** edit at `https://<cms domain>/admin` and publish. The website shows it within about a minute.
- **Variables:** changing one redeploys that service. Your local `.env` is separate.

## Problems

| You see | Fix |
|---|---|
| The `web` build fails with "Cannot reach Strapi" | `cms` isn't up yet, or `CMS_URL` is wrong. Deploy `cms` first, then redeploy `web` |
| The website shows errors, and the `web` log has `403` | Public role permissions are missing. Strapi adds them when it starts: redeploy `cms`, then `web` |
| The site is up, but the home page only says "The new range is on its way" and there are no products | The Railway Strapi has no content yet. Copy it over (step 3), then redeploy `web` |
| Admin login fails, or the log says "Cannot send secure cookie over unencrypted connection" | `NODE_ENV=production` is missing on `cms` |
| Photos disappear after a redeploy | The volume isn't attached, or not at `/app/public/uploads` |
| With MinIO, photos fail with `403` | The bucket isn't public. Run step 1b.2 again |
| Photos fail with "hostname is not configured" | `CMS_MEDIA_URL` is wrong. Fix it, then redeploy `web` |
| `cms` fails while installing packages | Strapi's lockfile must match pnpm 12.28.0. Install Strapi packages with `pnpm cms add` only ([2. Run it on your computer](02-run-locally.md#rules)) |
