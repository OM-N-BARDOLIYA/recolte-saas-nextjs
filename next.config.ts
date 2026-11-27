import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* standard Next.js config */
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
