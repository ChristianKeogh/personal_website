import { unstable_rethrow } from "next/navigation";
import GalleryClient, { ArtItem } from "./gallery-client";

export const revalidate = 60;

const MANIFEST_URL =
  "https://images-ch.s3.eu-north-1.amazonaws.com/manifest.json";
const IMAGE_HOST = "https://images-ch.s3.eu-north-1.amazonaws.com";

const CATEGORY = {
  personal: "Personal",
  "professional-animation": "Production",
} as const;

const SAFE_GALLERY_KEY =
  /^(personal|professional-animation)\/[A-Za-z0-9._/ -]+\.(jpe?g|png|gif|webp)$/i;

function parseKey(key: string) {
  if (
    !SAFE_GALLERY_KEY.test(key) ||
    key.includes("..") ||
    key.includes("//") ||
    key.includes("\\")
  ) {
    throw new Error("Invalid gallery key");
  }

  const parts = key.split("/");
  const root = parts[0];
  const category = CATEGORY[root as keyof typeof CATEGORY];
  if (!category || parts.some((part) => !part)) {
    throw new Error("Invalid gallery key");
  }
  if (root === "personal" && parts.length === 2) {
    return { category, folder: "", file: parts[1] };
  }
  if (parts.length === 3) {
    return { category, folder: parts[1], file: parts[2] };
  }
  throw new Error("Invalid gallery key");
}

async function getImages(): Promise<ArtItem[]> {
  const res = await fetch(MANIFEST_URL, { next: { revalidate: 60 } });
  if (!res.ok) {
    throw new Error(`Gallery manifest ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  if (!Array.isArray(data)) {
    throw new Error("Gallery manifest must be a JSON array");
  }

  return data.map(
    (entry: { key: string; description?: string; title?: string }) => {
      const { category, folder, file } = parseKey(entry.key);
      const description = entry.description ?? "";
      return {
        id: entry.key,
        title: entry.title || description || file,
        category,
        url: `${IMAGE_HOST}/${entry.key}`,
        description,
        folder,
      };
    }
  );
}

export default async function ArtPage() {
  try {
    const items = await getImages();
    return (
      <div className="py-8">
        <GalleryClient initialItems={items} />
      </div>
    );
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to load art gallery:", error);
    return (
      <div className="py-8">
        <GalleryClient
          initialItems={[]}
          error="Could not load the gallery."
        />
      </div>
    );
  }
}
