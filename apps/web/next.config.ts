import path from "node:path";
import type { NextConfig } from "next";

/** Where Strapi serves its uploaded media (its /uploads folder). Photos from Strapi load from here. */
const cmsMedia = new URL(process.env.CMS_MEDIA_URL ?? "http://localhost:1337/uploads/");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [new URL(`${cmsMedia.origin}${cmsMedia.pathname.replace(/\/?$/, "/")}**`)],
    // Next refuses to optimise images from local addresses unless allowed. Locally, MinIO is on
    // localhost, so allow it only in that case, never for a public media host.
    dangerouslyAllowLocalIP: ["localhost", "127.0.0.1"].includes(cmsMedia.hostname),
  },
  turbopack: {
    // The site lives in a pnpm workspace (apps/web), and its packages are installed in the workspace
    // root's node_modules. Without this, Next takes this folder's own git repo as the root and
    // cannot find `next` itself.
    root: path.join(__dirname, "../.."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
