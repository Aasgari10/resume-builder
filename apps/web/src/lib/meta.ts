// Page description and share tags (Open Graph) for the current page. Search engines that run the page's
// script read them; the defaults in index.html cover link previews of apps that do not.

import { useEffect } from "react";

type Meta = { title: string; description?: string; image?: string | null; type?: "website" | "article" };

function tag(attr: "name" | "property", key: string, value: string | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!value) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** Sets the page title, description and share tags; an image path is made absolute for previews. */
export function usePageMeta({ title, description, image, type = "website" }: Meta) {
  useEffect(() => {
    document.title = title;
    const img = image ? new URL(image, window.location.origin).href : undefined;
    tag("name", "description", description);
    tag("property", "og:title", title);
    tag("property", "og:description", description);
    tag("property", "og:type", type);
    tag("property", "og:url", window.location.href.split("#")[0]);
    tag("property", "og:image", img);
    tag("name", "twitter:image", img);
  }, [title, description, image, type]);
}
