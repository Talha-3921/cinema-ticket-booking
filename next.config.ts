import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/admin/movies": ["./public/assets/**/*"],
    "/admin/movies/**/*": ["./public/assets/**/*"],
    "/api/movies": ["./public/assets/**/*"],
    "/api/movies/**/*": ["./public/assets/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
