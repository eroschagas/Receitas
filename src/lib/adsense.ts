import "server-only";
import { AdSenseConfiguration } from "@/domain/AdSenseConfiguration";
import { isIndexable } from "@/lib/config";

export const adSense = new AdSenseConfiguration({
  clientId: process.env.ADSENSE_CLIENT_ID,
  enabled: process.env.ADSENSE_ENABLED === "true",
  isProduction: process.env.NODE_ENV === "production",
  isIndexable,
});
