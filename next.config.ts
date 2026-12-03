import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["**.run.app", "**.localhost", "localhost", "127.0.0.1"],
  experimental: {
    serverActions: {
      allowedOrigins: ["**.run.app", "localhost:3000", "127.0.0.1:3000"],
      bodySizeLimit: "20mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@prisma/client"],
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