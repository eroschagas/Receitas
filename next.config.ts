import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const indexable =
      process.env.SITE_INDEXABLE === "true" &&
      !!process.env.SITE_URL &&
      (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
    return indexable
      ? []
      : [
          {
            source: "/:path*",
            headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
          },
        ];
  },
};
export default config;
