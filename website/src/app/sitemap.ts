import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";
import { allRoutes } from "@/lib/routes";
import { LANGUAGE_ALTERNATES } from "@/content/locales";
import { VIDEOS, mp4Of } from "@/content/video";

const LANGUAGE_PAGES = new Set(Object.values(LANGUAGE_ALTERNATES));
const languages = Object.fromEntries(Object.entries(LANGUAGE_ALTERNATES).map(([k, v]) => [k, absolute(v)]));

// The watch page lists its videos, so search engines find the files, thumbnails and lengths without crawling the player.
const VIDEO_PAGE = "/video";
const videoEntries = VIDEOS.map((v) => ({
  title: v.name,
  thumbnail_loc: absolute(v.poster),
  description: v.description,
  content_loc: absolute(mp4Of(v)),
  duration: v.seconds,
  publication_date: v.uploaded,
  family_friendly: "yes" as const,
}));

export default function sitemap(): MetadataRoute.Sitemap {
  return allRoutes().map((r) => ({
    url: absolute(r.path),
    priority: r.priority,
    ...(r.modified ? { lastModified: r.modified } : {}),
    ...(LANGUAGE_PAGES.has(r.path) ? { alternates: { languages } } : {}),
    ...(r.path === VIDEO_PAGE ? { videos: videoEntries } : {}),
  }));
}
