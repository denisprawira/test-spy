import type { Core } from '@strapi/strapi';

// The database is set by one variable, DATABASE_URL: postgres://user:password@host:port/database
//   Local:   the root .env (Postgres in Docker)
//   Railway: DATABASE_URL=${{Postgres.DATABASE_URL}}
// No Core.Config.Database return type: it wrongly requires host/user/password even with a connectionString.
const config = ({ env }: Core.Config.Shared.ConfigParams) => {
  const url = env('DATABASE_URL');
  if (!url) {
    throw new Error('DATABASE_URL is not set. Locally: run `pnpm env:sync`. On Railway: add it to the cms service.');
  }

  return {
    connection: {
      client: 'postgres',
      connection: { connectionString: url },
    },
  };
};

export default config;
