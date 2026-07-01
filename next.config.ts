import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // StrictMode double-mounts effects in dev, which tears down and re-inits the
  // WebGL graph and leaves async callbacks racing on a disposed instance.
  // Off for this single-page WebGL app.
  reactStrictMode: false,
};

export default nextConfig;
