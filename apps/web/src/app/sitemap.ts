import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { PRODUCT } from "./product/menu";

// Only the public pages: the signed-in app and the API are not listed.
const PAGES = [
  "",
  "/pricing",
  "/self-host",
  "/integrations",
  "/switch",
  "/security",
  "/brand",
  "/privacy",
  "/terms",
  ...PRODUCT.map((p) => `/product/${p.slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
