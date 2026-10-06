import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 caching model: data is cached explicitly with "use cache",
  // everything that depends on the request (cookies, params) streams in.
  cacheComponents: true,
  images: {
    // Only our own product photos, installer uploads, the miniatures' example pictures and the
    // official payment marks.
    localPatterns: [
      { pathname: "/products/**", search: "" },
      { pathname: "/examples/**", search: "" },
      { pathname: "/payments/**", search: "" },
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
