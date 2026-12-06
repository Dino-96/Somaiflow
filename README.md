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
| `kurse.json` | Mittwochs- und Freitags-Kurs, inkl. Schalter `sommerpause.aktiv` |
| `ueber-mich.json` | Über mich |
| `angebote.json` | Angebote (Yoga, Soundhealing, Auftritt & Stimme, Massagen) |
| `philosophie.json` | Zitat |
| `spenden.json` | Spenden- & Tauschbasis |
| `kontakt.json` | Kontakt, inkl. E-Mail-Adresse (wird auch im Footer und für Google genutzt) |
| `standort.json` | Adresse, Kartenkoordinaten |
| `footer.json` | Fußzeile |
| `seo.json` | Seitentitel und Google-Beschreibung |

Die Komponenten in `src/components/` lesen diese Dateien nur noch aus. Textänderungen bitte in `src/data/` machen, nicht in den Komponenten.

Kleine Text-Notation (umgesetzt in `src/lib/text.ts`):

- Zeilenumbruch im Text = `<br>` auf der Seite
- `*Wort*` = hervorgehobenes Wort (Farbe/Kursiv je nach Stelle)
- `[Schreib mir](#kontakt)` = Link innerhalb der Seite

## Änderungen durch Simone

Simone ändert die Seite selbst über ChatGPT Codex: Sie beschreibt den Wunsch, Codex legt einen Pull Request an, Vercel baut eine Vorschau, sie klickt auf Merge. Die Regeln für Codex stehen in `AGENTS.md`.

## Sommerpause an- und ausschalten

`sommerpause.aktiv` in `src/data/kurse.json` auf `true` oder `false` setzen. Bei `false` zeigen die Kurskarten wieder Uhrzeit und Ort, und die Kurszeiten stehen wieder in den Google-Strukturdaten.
