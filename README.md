# somaiflow.de

Website von Simone Braun (Somai Flow, Yoga & Soundhealing in Riedlingen).
Astro 6 + Tailwind v4, gehostet auf Vercel, Repo auf GitHub (`Dino-96/Somaiflow`).

## Befehle

```sh
npm install        # einmalig
npm run dev        # lokal unter http://localhost:4321
npm run build      # Produktions-Build (Vercel macht das automatisch bei jedem Push)
```

## Wo stehen die Texte?

Alle sichtbaren Texte der Startseite liegen als JSON in `src/data/`, eine Datei pro Abschnitt:

| Datei | Abschnitt |
| --- | --- |
| `hero.json` | Startbereich ganz oben |
| `kurse.json` | Donnerstags- und Freitags-Kurs, Hinweis-Balken (`aktuell.text`), Schalter `sommerpause.aktiv` |
| `spenden.json` | Spenden- & Tauschbasis |
| `ueber-mich.json` | Über mich |
| `stimmen.json` | Rückmeldungen von Teilnehmenden |
| `angebote.json` | Angebote (Yoga inkl. Aerial, Soundhealing, Auftritt & Stimme, Massagen) |
| `philosophie.json` | Zitat |
| `faq.json` | Fragen und Antworten |
| `kontakt.json` | Kontakt, inkl. E-Mail-Adresse (wird auch im Footer und für Google genutzt) |
| `standort.json` | Adresse, Kartenkoordinaten, Foto vom Kursraum |
| `footer.json` | Fußzeile |
| `seo.json` | Seitentitel und Google-Beschreibung |

Die Komponenten in `src/components/` lesen diese Dateien nur noch aus. Textänderungen bitte in `src/data/` machen, nicht in den Komponenten.

Kleine Text-Notation (umgesetzt in `src/lib/text.ts`):

- Zeilenumbruch im Text = `<br>` auf der Seite
- `*Wort*` = hervorgehobenes Wort (Farbe/Kursiv je nach Stelle)
- `[Schreib mir](#kontakt)` = Link innerhalb der Seite

## Änderungen durch Simone

Simone ändert die Seite selbst über ChatGPT Codex: Sie beschreibt den Wunsch, Codex committet nach ihrer Freigabe direkt auf `main`, eine GitHub Action deployt auf Vercel. Die Regeln für Codex stehen in `AGENTS.md`.

## Sommerpause an- und ausschalten

`sommerpause.aktiv` in `src/data/kurse.json` auf `true` oder `false` setzen. Bei `false` zeigen die Kurskarten wieder Uhrzeit und Ort, und die Kurszeiten stehen wieder in den Google-Strukturdaten.

## Karte

Die OpenStreetMap-Karte im Abschnitt Kursort lädt erst nach Klick auf „Karte laden“ (Zwei-Klick-Lösung, DSGVO). Vorher geht keine Anfrage an OpenStreetMap. Beschrieben in der Datenschutzerklärung unter Punkt 4.
