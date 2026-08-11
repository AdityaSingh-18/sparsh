import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "ugpf.s3.eu-north-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "d14jliy97gjene.cloudfront.net",
      },
    ],
  },
};

export default nextConfig;