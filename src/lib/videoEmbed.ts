/** Cómo mostrar el `videoUrl` de una clase. La URL la carga un administrador a mano. */
export type VideoSource =
  | { type: "iframe"; src: string }
  | { type: "file"; src: string }
  | { type: "link"; src: string };

export function videoSource(value: string): VideoSource | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  // Descarta `javascript:`, `data:` y similares
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.replace(/^(www|m)\./, "");
  const [first = "", second = ""] = url.pathname.split("/").filter(Boolean);

  const youtubeId =
    host === "youtu.be"
      ? first
      : host === "youtube.com"
        ? first === "watch"
          ? url.searchParams.get("v")
          : ["embed", "shorts", "live"].includes(first)
            ? second
            : null
        : null;
  if (youtubeId && /^[\w-]{6,}$/.test(youtubeId)) {
    return { type: "iframe", src: `https://www.youtube-nocookie.com/embed/${youtubeId}` };
  }

  if (host === "vimeo.com" && /^\d+$/.test(first)) {
    return { type: "iframe", src: `https://player.vimeo.com/video/${first}` };
  }

  if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) return { type: "file", src: url.href };

  return { type: "link", src: url.href };
}
