import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const localDevOrigins = Object.values(networkInterfaces())
  .flatMap((interfaces) => interfaces ?? [])
  .filter(
    (network) =>
      !network.internal &&
      network.family === "IPv4" &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(network.address),
  )
  .map((network) => network.address);

const config: NextConfig = {
  allowedDevOrigins: localDevOrigins,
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
