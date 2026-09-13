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

Impressum und Datenschutz (`src/pages/`) sind bewusst nicht im CMS.

## CMS für Simone (`/admin`)

Unter `https://somaiflow.de/admin/` läuft [Sveltia CMS](https://sveltiacms.app). Es ist eine reine Browser-Oberfläche ohne eigenen Server: Simone meldet sich mit ihrem GitHub-Konto an, bearbeitet Felder, klickt „Speichern“. Das CMS schreibt einen Commit ins Repo, Vercel baut die Seite neu, nach etwa einer Minute ist die Änderung online.

Dateien:

- `public/admin/index.html` lädt das CMS (Version ist gepinnt).
- `public/admin/config.yml` beschreibt die Felder in deutscher Sprache.
- `src/pages/auth.ts` und `src/pages/callback.ts` erledigen den GitHub-Login (OAuth). Das sind die einzigen zwei Serverless-Routen der Seite, dafür ist der Vercel-Adapter drin. Der Rest bleibt statisch.

### Einmalige Einrichtung (Dino)

1. **GitHub-Konto für Simone.** Sie legt sich auf github.com ein eigenes Konto an (oder ihr macht das zusammen mit ihrer E-Mail-Adresse).
2. **Zugriff aufs Repo.** `Dino-96/Somaiflow` → Settings → Collaborators → „Add people“ → Simones GitHub-Namen eintragen, Rolle **Write**. Sie bestätigt die Einladung per E-Mail.
3. **OAuth-App anlegen** (in deinem GitHub-Konto): Settings → Developer settings → OAuth Apps → „New OAuth App“.
   - Application name: `Somai Flow CMS`
   - Homepage URL: `https://somaiflow.de`
   - Authorization callback URL: `https://somaiflow.de/callback`
   - Nach dem Anlegen: Client ID kopieren, „Generate a new client secret“ klicken und das Secret sofort kopieren (wird nur einmal angezeigt).
4. **Vercel:** Projekt → Settings → Environment Variables. Zwei Einträge für Production (und Preview):
   - `GITHUB_CLIENT_ID` = Client ID
   - `GITHUB_CLIENT_SECRET` = Client Secret
5. **Deployen:** `git push`. Vercel baut. Falls die Env-Variablen erst nach dem Push eingetragen wurden, einmal „Redeploy“ klicken.
6. **Testen:** `https://somaiflow.de/admin/` öffnen → „Mit GitHub anmelden“ → GitHub fragt einmal nach Erlaubnis → Feldansicht erscheint. Ein Testfeld ändern, speichern, nach einer Minute die Seite prüfen.
7. **Simone einweisen:** Lesezeichen auf `/admin/`, Anmeldung mit ihrem Konto, kurz die drei Notationsregeln zeigen (Enter, `*Wort*`, Link).

Lokal testen geht mit einer zweiten OAuth-App (Callback `http://localhost:4321/callback`) und einer `.env` nach Vorlage von `.env.example`.

### Sommerpause an- und ausschalten

Im CMS unter „2 · Kurse“ → „Pause“ → Schalter „Pause aktiv?“. Aus = die Kurskarten zeigen wieder Uhrzeit und Ort, und die Kurszeiten stehen wieder in den Google-Strukturdaten. Ohne CMS: `sommerpause.aktiv` in `src/data/kurse.json` auf `false` setzen.

## DSGVO-Hinweis

Das CMS unter `/admin` lädt Skripte von unpkg.com und spricht mit api.github.com. Das betrifft nur Simone als eingeloggte Redakteurin, nicht die Besucher der Seite. Für Besucher ändert sich nichts.
