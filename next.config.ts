import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the sandbox gateway (which forwards a different Host header) to reach
  // the dev server without being blocked by Next.js origin protection.
  allowedDevOrigins: ["*"],
  reactStrictMode: false,
  // Produce a self-contained server (.next/standalone) for cloud deployment.
  output: "standalone",
};

export default nextConfig;
