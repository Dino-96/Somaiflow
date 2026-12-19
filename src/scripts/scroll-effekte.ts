/**
 * Scroll-Effekte der Startseite. Das Skript rechnet nur Zahlen aus,
 * das Aussehen steht im CSS (global.css, Block "Scroll-Effekte").
 *
 *   data-scroll="szene"      Abschnitt bleibt kurz stehen. --p läuft von 0 bis 1,
 *                            während man durch ihn hindurchscrollt.
 *   data-scroll="durchlauf"  --p läuft von 0 bis 1, während das Element
 *                            von unten bis zur Bildschirmmitte wandert.
 *   data-scroll="weg"        --p ist der Anteil des Elements, der schon über der Linie
 *                            bei 72 % der Bildschirmhöhe liegt (Yoga-Stile, YogaWeg.astro).
 *   data-woerter             Text wird in Wörter zerlegt, die nacheinander scharf werden.
 *   data-bg="sand|eukalyptus" Seitenhintergrund wechselt, solange der Abschnitt
 *                            in der Bildschirmmitte liegt.
 *
 * Gegen Ruckeln: Ein Mausrad scrollt in Sprüngen. Darum folgt --p dem Scrollen
 * nicht hart, sondern gleitet der echten Position kurz hinterher. Die Wörter
 * bekommen nur eine Klasse (.da), das Scharfwerden selbst macht ein CSS-Übergang.
 *
 * Wer am Gerät "Bewegung reduzieren" eingestellt hat, bekommt nichts davon:
 * dann setzt Base.astro html.scroll-fx nicht und alles bleibt ruhig stehen.
 */


function zerlegeInWoerter(wurzel: HTMLElement): HTMLElement[] {
  const textknoten: Text[] = [];
  const walker = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textknoten.push(walker.currentNode as Text);

  const woerter: HTMLElement[] = [];
  for (const knoten of textknoten) {
    const teile = (knoten.textContent ?? '').split(/(\s+)/);
    const neu = document.createDocumentFragment();
    for (const teil of teile) {
      if (teil === '') continue;
      if (/^\s+$/.test(teil)) {
        neu.append(teil);
        continue;
      }
      const wort = document.createElement('span');
      wort.className = 'wort';
      wort.textContent = teil;
      neu.append(wort);
      woerter.push(wort);
    }
    knoten.replaceWith(neu);
  }
  return woerter;
}

const begrenze = (x: number) => Math.min(1, Math.max(0, x));

function fortschritt(el: HTMLElement, vh: number): number {
  const r = el.getBoundingClientRect();
  if (el.dataset.scroll === 'szene') {
    // Start: Oberkante bei 65 % der Bildschirmhöhe. Ende: kurz bevor die Szene sich wieder löst.
    // Die Effekte sind erst bei --p = 0.9 fertig, also fast genau dann, wenn es weitergeht.
    const start = vh * 0.65;
    const strecke = start + Math.max(0, r.height - vh) * 0.9;
    return begrenze((start - r.top) / strecke);
  }
  if (el.dataset.scroll === 'weg') {
    return begrenze((vh * 0.72 - r.top) / r.height);
  }
  // durchlauf: von "taucht unten auf" bis "Mitte des Elements in der Bildschirmmitte"
  const start = vh * 0.95;
  const ende = vh * 0.5 - r.height / 2;
  return begrenze((start - r.top) / (start - ende));
}

function start() {
  // html.scroll-fx setzt Base.astro schon im <head> (nicht bei "Bewegung reduzieren")
  if (!document.documentElement.classList.contains('scroll-fx')) return;

  // Wortgruppen: jede gehört zu der Szene, in der sie steht
  const texte = [...document.querySelectorAll<HTMLElement>('[data-woerter]')].map((wurzel) => ({
    szene: wurzel.closest<HTMLElement>('[data-scroll]'),
    woerter: zerlegeInWoerter(wurzel),
    sichtbar: 0,
  }));

  const ziele = [...document.querySelectorAll<HTMLElement>('[data-scroll]')].map((el) => ({
    el,
    soll: 0, // wo --p laut Scrollposition sein müsste
    ist: -1, // wo --p gerade steht (gleitet hinterher)
  }));
  const flaechen = [...document.querySelectorAll<HTMLElement>('[data-bg]')];
  let aktuelleFarbe = '';
  let geplant = false;
  let gleitet = false;
  let letzteZeit = 0;

  /** Liest die Scrollposition und legt fest, wohin alles soll. */
  function zeichne() {
    geplant = false;
    const vh = window.innerHeight;

    for (const z of ziele) {
      z.soll = fortschritt(z.el, vh);
      if (z.ist < 0) setze(z, z.soll); // erster Durchlauf: ohne Gleiten an die richtige Stelle
    }

    // Wörter: wie viele schon scharf sein sollen. Bei --p = 0.9 sind alle da.
    for (const t of texte) {
      const z = ziele.find((x) => x.el === t.szene);
      if (!z) continue;
      const anzahl = Math.max(0, Math.min(t.woerter.length, Math.floor((z.soll / 0.9) * (t.woerter.length + 2)) - 2));
      if (anzahl === t.sichtbar) continue;
      const von = Math.min(anzahl, t.sichtbar);
      const bis = Math.max(anzahl, t.sichtbar);
      for (let i = von; i < bis; i++) t.woerter[i].classList.toggle('da', i < anzahl);
      t.sichtbar = anzahl;
    }

    if (!gleitet && ziele.some((z) => z.ist !== z.soll)) {
      gleitet = true;
      letzteZeit = 0;
      requestAnimationFrame(gleite);
    }

    // Hintergrund: der Abschnitt, der die Bildschirmmitte überdeckt, bestimmt die Farbe
    let farbe = '';
    for (const el of flaechen) {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.5 && r.bottom > vh * 0.5) farbe = el.dataset.bg ?? '';
    }
    if (farbe !== aktuelleFarbe) {
      aktuelleFarbe = farbe;
      if (farbe) document.body.dataset.flaeche = farbe;
      else delete document.body.dataset.flaeche;
    }
  }

  function setze(z: (typeof ziele)[number], wert: number) {
    z.ist = wert;
    z.el.style.setProperty('--p', wert.toFixed(4));
  }

  /** Lässt --p weich zur Sollposition gleiten. Läuft nur, solange sich etwas bewegt. */
  function gleite(jetzt: number) {
    const dt = letzteZeit ? Math.min(jetzt - letzteZeit, 50) : 16;
    letzteZeit = jetzt;
    const anteil = 1 - Math.exp(-dt / 110); // nach gut 0,3 s ist der Abstand praktisch aufgeholt
    let offen = false;
    for (const z of ziele) {
      if (z.ist === z.soll) continue;
      const abstand = z.soll - z.ist;
      if (Math.abs(abstand) < 0.0005) setze(z, z.soll);
      else {
        setze(z, z.ist + abstand * anteil);
        offen = true;
      }
    }
    if (offen) requestAnimationFrame(gleite);
    else gleitet = false;
  }

  function plane() {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(zeichne);
  }

  window.addEventListener('scroll', plane, { passive: true });
  window.addEventListener('resize', plane);
  zeichne();
}

start();
