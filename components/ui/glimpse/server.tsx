import type { GlimpseData } from "./types";

const TITLE_REGEX = /<title[^>]*>([^<]+)<\/title>/u;
const META_TAG_REGEX = /<meta\s[^>]*>/giu;
const META_ATTR_REGEX = /([^\s=/>]+)="([^"]*)"/gu;

const EMPTY_GLIMPSE: GlimpseData = {
  description: null,
  favicon: null,
  image: null,
  title: null,
};

const resolveUrl = (baseUrl: string, relativeUrl: string): string => {
  try {
    return new URL(relativeUrl, baseUrl).href;
  } catch {
    return relativeUrl;
  }
};

const faviconUrl = (url: string): string | null => {
  try {
    const { hostname } = new URL(url);
    return hostname
      ? `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`
      : null;
  } catch {
    return null;
  }
};

const extractContent = (match: RegExpMatchArray | null): string | null =>
  match?.at(1) ?? null;

const decodeEntities = (value: string): string =>
  value
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

const parseMetaTags = (html: string): Map<string, string> => {
  const meta = new Map<string, string>();

  for (const [tag] of html.matchAll(META_TAG_REGEX)) {
    const attributes = new Map<string, string>();
    for (const [, name, value] of tag.matchAll(META_ATTR_REGEX)) {
      attributes.set(name.toLowerCase(), value);
    }

    const key = attributes.get("property") ?? attributes.get("name");
    const content = attributes.get("content");
    if (key && content && !meta.has(key)) {
      meta.set(key, content);
    }
  }

  return meta;
};

export const glimpse = async (url: string): Promise<GlimpseData> => {
  const favicon = faviconUrl(url);

  try {
    const controller = new AbortController();
    // 5 second timeout
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)" },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return { ...EMPTY_GLIMPSE, favicon };
    }

    const data = await response.text();
    const meta = parseMetaTags(data);
    const imageUrl = meta.get("og:image") ?? meta.get("twitter:image");
    const resolvedImageUrl = imageUrl
      ? resolveUrl(url, imageUrl)
      : "https://placehold.co/1200x630?text=Preview+Not+Found";
    const rawDescription =
      meta.get("description") ?? meta.get("og:description");
    const rawTitle =
      extractContent(data.match(TITLE_REGEX)) ?? meta.get("og:title");

    return {
      description: rawDescription ? decodeEntities(rawDescription) : null,
      favicon,
      image: resolvedImageUrl,
      title: rawTitle ? decodeEntities(rawTitle) : null,
    };
  } catch {
    // Silently handle fetch errors (network issues, timeouts, invalid URLs, etc.)
    return { ...EMPTY_GLIMPSE, favicon };
  }
};

export const prefetchGlimpses = async (
  urls: string[]
): Promise<Record<string, GlimpseData>> => {
  const uniqueUrls = [...new Set(urls.filter(Boolean))];
  const entries = await Promise.all(
    uniqueUrls.map(async (url) => [url, await glimpse(url)] as const)
  );

  return Object.fromEntries(entries);
};
