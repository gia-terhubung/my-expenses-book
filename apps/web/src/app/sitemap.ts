import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/id", "/privacy", "/terms"].map((path) => ({ url: `${SITE.url}${path}` }));
}
