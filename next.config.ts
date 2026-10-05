import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 caching model: data is cached explicitly with "use cache",
  // everything that depends on the request (cookies, params) streams in.
  cacheComponents: true,
};

export default nextConfig;
