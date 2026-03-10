import type { NextConfig } from "next";
import withBundleAnalyzer from "@next/bundle-analyzer";

const isStaticExport = process.env.STATIC_EXPORT === "true";
const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8000";

const output = isStaticExport ? "export" : "standalone";

const nextConfig: NextConfig = {
  output,
  trailingSlash: isStaticExport,
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      effect: false,
      sury: false,
      "@valibot/to-json-schema": false,
    };
    return config;
  },
};

if (!isStaticExport) {
  nextConfig.rewrites = async () => [
    {
      source: "/api/backend/:path*",
      destination: `${BACKEND_URL}/:path*`,
    },
  ];
}

const analyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

export default analyzer(nextConfig);
