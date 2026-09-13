/**
 * Origin, auf den GitHub nach dem Login zurückleiten soll.
 * Produktion: immer die kanonische Domain (muss exakt zur Callback-URL der GitHub-OAuth-App passen).
 * Lokal (astro dev): localhost, damit sich der Login auch lokal testen lässt.
 */
export function siteOrigin(url: URL): string {
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return url.origin;
  return import.meta.env.SITE ?? url.origin;
}
