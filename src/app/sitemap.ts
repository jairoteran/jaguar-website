import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-origin";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  // Legal drafts and private routes are intentionally not indexed.
  return origin
    ? [{ url: origin, changeFrequency: "monthly", priority: 1 }]
    : [];
}
