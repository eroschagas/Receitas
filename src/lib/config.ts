const configuredUrl = process.env.SITE_URL?.trim();
export const siteUrl = configuredUrl ? new URL(configuredUrl) : undefined;
if (siteUrl && !["https:", "http:"].includes(siteUrl.protocol))
  throw new Error("SITE_URL deve ser uma URL HTTP(S).");
export const isIndexable =
  !!siteUrl &&
  process.env.SITE_INDEXABLE === "true" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
export const siteName = "Eros Receitaria";
export const absoluteUrl = (path: string) =>
  siteUrl ? new URL(path, siteUrl).toString() : undefined;
