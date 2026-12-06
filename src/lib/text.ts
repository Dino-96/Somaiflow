/**
 * Wandelt die einfache Text-Notation aus den JSON-Dateien (src/data) in HTML um.
 * Regeln für die Texte in src/data:
 *   Zeilenumbruch  -> <br />
 *   *Wort*         -> hervorgehobenes Wort (CSS-Klasse per Option, Standard: key-word)
 *   [Text](#ziel)  -> Link innerhalb der Seite
 * Der Text wird zuerst HTML-escaped, damit keine fremden Tags durchrutschen.
 */
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface RichOptions {
  /** CSS-Klasse für *hervorgehobene* Wörter */
  em?: string;
  /** CSS-Klasse für den <br />, z. B. "hidden md:block" für Umbrüche nur am Desktop */
  br?: string;
}

export function rich(text: string, opts: RichOptions = {}): string {
  const emClass = opts.em ?? 'key-word';
  // Leerzeichen vor dem <br>, damit die Wörter nicht zusammenkleben, wenn der Umbruch per CSS ausgeblendet ist
  const br = opts.br ? ` <br class="${opts.br}" />` : '<br />';
  return escapeHtml(text)
    .replace(
      /\[([^\]]+)\]\((#[\w-]+)\)/g,
      (_m, label, href) =>
        `<a href="${href}" class="text-eucalyptus-deep hover:text-ink underline underline-offset-2 transition-colors">${label}</a>`,
    )
    .replace(/\*([^*\n]+)\*/g, `<span class="${emClass}">$1</span>`)
    .replace(/\r?\n/g, br);
}
