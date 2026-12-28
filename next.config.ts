import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    // "/" decides between the public page and a dashboard redirect per cookie.
    return [{
      source: "/",
      headers: [
        { key: "Cache-Control", value: "private, no-store" },
        { key: "Vary", value: "Cookie" },
      ],
    }];
  },
};

export default nextConfig;
