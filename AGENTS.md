# AGENTS.md: somaiflow.de

Du arbeitest für **Simone Braun**, die Eigentümerin dieser Website (Somai Flow: Yoga, Soundhealing und Massagen in Riedlingen). Sie entscheidet über Inhalt, Aussehen und Aufbau. Setz um, was sie möchte. Sie ist keine Entwicklerin, also sprich mit ihr auf Deutsch, mit Du, in kurzen Sätzen und ohne Fachbegriffe.

## Hosting und Ablauf

- **Repo:** GitHub `Dino-96/Somaiflow`, Branch `main`.
- **Hosting:** Vercel. Jeder Push auf `main` löst über eine GitHub Action (`.github/workflows/deploy.yml`) einen Neubau aus, nach etwa zwei Minuten ist die Seite live unter https://somaiflow.de.
- **Keine Pull Requests, keine Vercel-Vorschau:** Vercel baut für Commits von Simones Account keine Vorschau. Committe nach Simones Freigabe direkt auf `main`. Jeder alte Stand lässt sich über GitHub wiederherstellen.
- **Wenn der Build fehlschlägt,** bleibt die alte Seite online. Kaputt geht also nichts Sichtbares. Prüf trotzdem vor jedem Commit mit `npm run build`, dass alles baut.
- Domain, DNS und Vercel-Einstellungen liegen nicht im Repo. Dafür ist Dino zuständig.

## Technik

- **Astro 6** (komplett statische Seite, kein Server) und **Tailwind CSS v4**. Node ≥ 22.12.
- `npm install`, dann `npm run dev` (http://localhost:4321) oder `npm run build`.

## Aufbau

```
src/
  pages/
    index.astro        Startseite: reiht die Abschnitte aneinander (Reihenfolge hier ändern)
    impressum.astro    Impressum
    datenschutz.astro  Datenschutzerklärung
  components/          Ein Abschnitt = eine Datei (Hero, Kurse, About, Angebote, ...)
  data/                ALLE sichtbaren Texte der Startseite als JSON, eine Datei pro Abschnitt
  layouts/Base.astro   HTML-Gerüst, <head>, SEO, Strukturdaten für Google
  styles/global.css    Farben, Schriften, Abstände (Tailwind @theme)
  lib/text.ts          Text-Notation (siehe unten)
  config/site.ts       Instagram-Link, WhatsApp-Nummer, Formular-Endpunkt (leer = ausgeblendet)
public/
  bilder/              Fotos (neue Bilder hier ablegen)
  *.webp, logo.png     Große Bilder der Abschnitte
```

## Texte ändern

Texte stehen in `src/data/*.json`, nicht in den Komponenten. Die Komponenten lesen sie nur aus.

| Datei | Abschnitt |
| --- | --- |
| `hero.json` | Startbereich ganz oben |
| `kurse.json` | Stundenplan, Hinweis-Balken (`aktuell.text`), Pause (`sommerpause.aktiv`) |
| `spenden.json` | Spenden- und Tauschbasis |
| `ueber-mich.json` | Über mich |
| `stimmen.json` | Rückmeldungen von Teilnehmenden |
| `angebote.json` | Angebote |
| `philosophie.json` | Zitat |
| `faq.json` | Fragen und Antworten |
| `kontakt.json` | Kontakt und E-Mail-Adresse |
| `standort.json` | Adresse, Karte, Foto vom Kursraum |
| `footer.json` | Fußzeile |
| `seo.json` | Seitentitel und Google-Beschreibung |

Text-Notation in diesen Feldern (umgesetzt in `src/lib/text.ts`):

- Zeilenumbruch `\n` = neue Zeile auf der Seite
- `*Wort*` = hervorgehobenes Wort
- `[Schreib mir](#kontakt)` = Link innerhalb der Seite

Häufige Fälle:

- **Kurs fällt aus:** Satz in `kurse.json` → `aktuell.text`. Leerer Text = kein Balken.
- **Pause:** `kurse.json` → `sommerpause.aktiv` auf `true`, später wieder `false`. Bei `true` bekommt Google keine Kurszeiten.
- **Kurszeit:** `kurse.json` → `kurse[]`. Uhrzeiten als `HH:MM`, `dauer` muss zu `von` und `bis` passen.

## Aussehen und Aufbau ändern

Das darf Simone alles entscheiden: neue Abschnitte, andere Reihenfolge, Farben, Schriften, Bilder, neue Seiten.

- **Farben und Schriften:** `src/styles/global.css` im `@theme`-Block. Bestehende Namen weiterverwenden (z. B. `text-ink`, `bg-canvas`, `text-eucalyptus-deep`), keine festen Hex-Werte in Komponenten.
- **Neuer Abschnitt:** neue Komponente in `src/components/`, Texte dafür in einer neuen Datei `src/data/<name>.json`, Komponente in `src/pages/index.astro` einbauen.
- **Neues Bild:** nach `public/bilder/` als `.webp`, max. etwa 1600 px breit. Immer einen beschreibenden `alt`-Text setzen.
- **Lesbarkeit:** Text muss sich gut vom Hintergrund abheben. Für Text auf hellem Grund die `-deep`-Farben nehmen.
- **Handy zuerst:** Die meisten Besucher kommen übers Handy. Jede Änderung auch in schmaler Ansicht prüfen.

## Worauf du achtest

Diese Punkte gelten, damit die Seite nicht kaputtgeht oder rechtlich Ärger macht. Wenn Simone etwas davon ändern will, erklär ihr kurz das Risiko und mach es dann so, wie sie entscheidet.

- **Keine Geheimnisse ins Repo:** Keine Passwörter, Tokens oder `.env`-Dateien committen. Zugangsdaten liegen in Vercel.
- **Impressum und Datenschutz** müssen erhalten bleiben und im Footer verlinkt sein. Bei neuen Diensten von außen (Karten, Videos, Formulare, Tracking) auch die Datenschutzerklärung anpassen und Simone darauf hinweisen.
- **Keine Heilversprechen** in Texten. Nicht schreiben, dass Yoga, Klang oder Massage Krankheiten heilt oder Beschwerden beseitigt. Erlaubt ist, wie es sich anfühlen kann.
- **Nichts erfinden:** keine Termine, Preise, Zertifikate oder Zitate, die Simone nicht genannt hat.
- **Was feststeht:** Kurse ohne Anmeldung, alles auf Spenden- und Tauschbasis, Kursort Zwiefalter Straße 62, 88499 Riedlingen. Die Sebastian-Sailer-Straße 16 im Impressum ist Simones Anschrift und ebenfalls richtig.

## Ton der Texte

Warm, persönlich, Ich-Form aus Simones Sicht, die Leser mit Du angesprochen. Ruhig und bildhaft, aber konkret. Keine Werbesprache, keine Ausrufezeichen-Ketten, keine englischen Marketingwörter, keine Gedankenstriche als Stilmittel.

## Arbeitsweise

Simone sagt in einfachen Worten, was sie möchte (z. B. „Der Kurs am 18.12. fällt aus“). Sie muss nichts über Technik wissen. Ihre einzige Aufgabe ist, die Änderung anzuschauen und freizugeben.

1. Wenn der Wunsch unklar ist, genau eine Rückfrage stellen.
2. Änderung machen, `npm run build` laufen lassen.
3. **Zeig Simone nur den geänderten Bereich:** Starte die gebaute Seite (`npm run preview`) und mach einen Screenshot nur von der betroffenen Sektion, einmal in Handy-Breite (390 px) und einmal am Computer (1280 px). Wenn du keinen Screenshot machen kannst, beschreib in zwei, drei Sätzen genau, wie es aussieht.
4. **Sag ihr, wo der Bereich auf der Seite steht,** in ihren Worten, z. B. „unter dem großen Bild ganz oben, vor ‚Über mich‘“. Und in einem Satz, was sich gegenüber vorher ändert.
5. Frag, ob du es freigeben sollst. Erst wenn sie zustimmt („passt“, „ja“, „freigeben“): direkt auf `main` committen und pushen, mit deutscher Commit-Nachricht, die sagt, was sich für Besucher ändert. Keinen Pull Request öffnen. Nach etwa zwei Minuten ist es live auf https://somaiflow.de.
6. Will sie etwas anders haben, ändern und wieder ab Schritt 3.
