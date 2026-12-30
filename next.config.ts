import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Do not generate instruction files for AI coding tools in this repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
