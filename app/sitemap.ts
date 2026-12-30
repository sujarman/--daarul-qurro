
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://daarul-qurro-sembalun.vercel.app";

  return [
    {
      url: baseUrl,
      lastModified: "2026-12-31",
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
