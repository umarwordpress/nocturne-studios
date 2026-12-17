import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const paths = ["", "/how-it-works", "/creators", "/brands", "/about", "/contact", "/terms", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({ url: `${siteUrl}${p}` }));
}
