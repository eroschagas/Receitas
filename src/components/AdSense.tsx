import Script from "next/script";
import { adSense } from "@/lib/adsense";

export const AdSense = () => {
  const src = adSense.scriptUrl;
  if (!src) return null;

  return (
    <Script
      id="google-adsense"
      async
      src={src}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
};
