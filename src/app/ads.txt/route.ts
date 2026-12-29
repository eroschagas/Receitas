import { adSense } from "@/lib/adsense";

export const dynamic = "force-dynamic";

export const GET = () => {
  const content = adSense.adsTxt;

  return new Response(content ?? "Not found\n", {
    status: content ? 200 : 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
