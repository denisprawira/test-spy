/**
 * Typed client for Strapi's REST API. The types in schema.d.ts are generated from Strapi's OpenAPI
 * spec (apps/cms/src/extensions/documentation/…/full_documentation.json): run `pnpm cms:types` from
 * the repo root after changing the CMS schema.
 */
import createClient from "openapi-fetch";
import type { paths } from "./schema";

/** Strapi's REST API. Read on the server only. */
export const CMS_URL = process.env.CMS_URL ?? "http://localhost:1337/api";

/** Optional Strapi API token (Settings → API Tokens). Without it, requests use the Public role. */
const token = process.env.CMS_TOKEN;

export const cms = createClient<paths>({
  baseUrl: CMS_URL,
  headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  querySerializer: strapiQuery,
});

/**
 * Writes a query the way Strapi reads it: nested values in brackets, such as
 * `populate[ticker][on][links.collection-link][populate]=collection`. openapi-fetch's own
 * serializer stops at one level, and Strapi needs deeper ones to populate dynamic zones.
 */
function strapiQuery(query: Record<string, unknown>): string {
  const parts: string[] = [];
  const add = (key: string, value: unknown) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) value.forEach((item, i) => add(`${key}[${i}]`, item));
    else if (typeof value === "object") for (const [k, v] of Object.entries(value)) add(`${key}[${k}]`, v);
    else parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  };
  for (const [key, value] of Object.entries(query)) add(key, value);
  return parts.join("&");
}

/**
 * A nested populate. The spec types `populate` as string | string[], but Strapi also takes an
 * object, which dynamic zones need (`on` fragments). This keeps that one cast in one place.
 */
export function nestedPopulate(populate: Record<string, unknown>): string {
  return populate as unknown as string;
}
