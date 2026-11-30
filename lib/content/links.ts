const SAFE_EXTERNAL_PROTOCOLS = new Set(["http", "https", "mailto", "tel"]);

/** Allow relative links and a small set of explicit, non-executable protocols. */
export function isSafeContentHref(href: string): boolean {
  const normalized = href.replace(/[\u0000-\u0020\u007f]/g, "");
  const protocol = /^([a-z][a-z\d+.-]*):/i.exec(normalized)?.[1]?.toLowerCase();
  return !protocol || SAFE_EXTERNAL_PROTOCOLS.has(protocol);
}
