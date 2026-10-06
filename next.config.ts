import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 caching model: data is cached explicitly with "use cache",
  // everything that depends on the request (cookies, params) streams in.
  cacheComponents: true,
  images: {
    // Only our own product photos, installer uploads and the miniatures' example pictures.
    localPatterns: [
      { pathname: "/products/**", search: "" },
      { pathname: "/examples/**", search: "" },
      { pathname: "/media/**", search: "" },
    ],
  },
  experimental: {
    serverActions: {
      // Installers upload job photos (up to 10 MB each) through a Server Action.
      bodySizeLimit: "11mb",
    },
  },
};

export default nextConfig;
