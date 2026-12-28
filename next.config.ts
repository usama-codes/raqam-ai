import type { NextConfig } from "next";

// Older addresses of this same deployment. Search engines should only see one.
const OLD_HOSTS = ["www.raqamai.tech", "raqamai.vercel.app", "raqam-ai-two.vercel.app"];

const nextConfig: NextConfig = {
  // Hides the round "N" button Next.js shows in the corner during development.
  devIndicators: false,
  async redirects() {
    return OLD_HOSTS.map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://raqamai.tech/:path*",
      permanent: true,
    }));
  },
};

export default nextConfig;
