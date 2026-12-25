const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

export function isSafeHref(href: string): boolean {
  if (!href) return false;
  if (href.startsWith("/") || href.startsWith("#") || href.startsWith("?")) {
    return !href.startsWith("//");
  }

  try {
    const url = new URL(href);
    return SAFE_PROTOCOLS.has(url.protocol);
  } catch {
    return false;
  }
}

export function isLocalImageSrc(src: string): boolean {
  return (
    src.startsWith("/images/") &&
    !src.includes("..") &&
    !src.includes("\\") &&
    !src.includes("%")
  );
}

const NASA_IMAGE_HOSTS = [
  "nasa.gov",
  "science.nasa.gov",
  "assets.science.nasa.gov",
  "apod.nasa.gov",
  "images-assets.nasa.gov"
];

const NASA_VIDEO_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
  "player.vimeo.com",
  "www.nasa.gov",
  "nasa.gov"
];

function hostAllowed(hostname: string, allowed: string[]): boolean {
  const host = hostname.toLowerCase();
  return allowed.some(
    (allowedHost) => host === allowedHost || host.endsWith(`.${allowedHost}`)
  );
}

export function isAllowedApodMediaUrl(
  url: string,
  mediaType: "image" | "video"
): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return mediaType === "image"
      ? hostAllowed(parsed.hostname, NASA_IMAGE_HOSTS)
      : hostAllowed(parsed.hostname, NASA_VIDEO_HOSTS) ||
          hostAllowed(parsed.hostname, NASA_IMAGE_HOSTS);
  } catch {
    return false;
  }
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
