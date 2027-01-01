import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  // Emits page/index.html, so both /page and /page/ open (GitHub Pages redirects the first).
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  /* config options here */
  reactStrictMode: true,
};

export default nextConfig;
