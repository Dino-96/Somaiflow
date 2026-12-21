/**
 * Zeichnet den Pinselstrich für die Yoga-Stile (YogaWeg.astro).
 *
 * Der Strich wird nicht als fertiges Bild geladen, sondern hier berechnet, damit er
 * immer genau an den Texten vorbeiläuft, egal wie breit der Bildschirm ist oder wie
 * lang ein Text wird. Er sieht aus wie Tusche: mal dick, mal dünn, raue Ränder,
 * trockene Stellen und feine Borstenlinien daneben, wie der Kreis im Logo.
 *
 * Der Tusche-Filter ist teuer. Darum wird der Strich nur einmal gerechnet und als
 * fertiges Bild (Canvas) abgelegt. Sonst rechnet das Handy ihn beim Scrollen ständig neu
 * und die Seite ruckelt. Das Sichtbarwerden beim Scrollen macht das CSS (transform mit --p).
 */

type Punkt = { x: number; y: number };

let zaehler = 0;

/** Rechnet das SVG einmal in ein Canvas um. Klappt das nicht, bleibt das SVG selbst stehen. */
async function alsBild(ziel: HTMLElement, svg: string, B: number, H: number) {
  const stand = String(++zaehler);
  ziel.dataset.stand = stand;
  try {
    const bild = new Image();
    bild.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await bild.decode();
    if (ziel.dataset.stand !== stand) return; // inzwischen wurde neu gezeichnet
    const dichte = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(B * dichte);
    canvas.height = Math.round(H * dichte);
    const stift = canvas.getContext('2d');
    if (!stift) throw new Error('kein Canvas');
    stift.drawImage(bild, 0, 0, canvas.width, canvas.height);
    ziel.replaceChildren(canvas);
  } catch {
    if (ziel.dataset.stand === stand) ziel.innerHTML = svg;
  }
}

function zeichne(weg: HTMLElement) {
  const ziel = weg.querySelector<HTMLElement>('.weg-strich-bild');
  const stationen = [...weg.querySelectorAll<HTMLElement>('.weg-station')];
  if (!ziel || stationen.length === 0) return;

  const B = weg.clientWidth;
  const H = weg.clientHeight;
  const breit = window.matchMedia('(min-width: 768px)').matches;
  const mitte = breit ? B / 2 : 30;
  const schwung = breit ? 62 : 13;

  // Wendepunkte: Start oben in der Mitte, dann an jeder Station ein Ausschlag zur Textseite
  const punkte: Punkt[] = [{ x: mitte, y: 0 }];
  stationen.forEach((li, i) => {
    const rechts = breit ? li.dataset.seite === 'rechts' : i % 2 === 0;
    punkte.push({ x: mitte + (rechts ? schwung : -schwung), y: li.offsetTop + 17 });
  });
  const letzter = punkte[punkte.length - 1];
  punkte.push({ x: mitte, y: Math.min(H - 4, letzter.y + 110) });

  // Kurve abtasten. Zwischen zwei Wendepunkten läuft x weich wie eine halbe Welle.
  const links: Punkt[] = [];
  const rechtsSeite: Punkt[] = [];
  const borsteA: Punkt[] = [];
  const borsteB: Punkt[] = [];
  const abschnitte = punkte.length - 1;
  for (let s = 0; s < abschnitte; s++) {
    const a = punkte[s];
    const b = punkte[s + 1];
    const schritte = Math.max(8, Math.ceil((b.y - a.y) / 5));
    for (let k = s === 0 ? 0 : 1; k <= schritte; k++) {
      const t = k / schritte;
      const x = a.x + ((b.x - a.x) * (1 - Math.cos(Math.PI * t))) / 2;
      const y = a.y + (b.y - a.y) * t;
      // Richtung und Querrichtung an dieser Stelle
      const dx = ((b.x - a.x) * Math.PI * Math.sin(Math.PI * t)) / 2;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dy / len;
      const ny = -dx / len;

      // Strichstärke: im Schwung dick, an den Wendepunkten dünn (wie Druck auf den Pinsel)
      let w = 2.4 + 8.5 * Math.pow(Math.sin(Math.PI * t), 1.2) * (0.72 + 0.28 * Math.sin(s * 2.1 + 1));
      if (s === 0) w += 7 * Math.max(0, 1 - y / 45); // Ansatz: der Pinsel setzt satt auf
      if (s === abschnitte - 1) w *= Math.pow(1 - t, 0.8); // Ende: läuft dünn aus
      if (!breit) w *= 0.7;

      links.push({ x: x + (nx * w) / 2, y: y + (ny * w) / 2 });
      rechtsSeite.push({ x: x - (nx * w) / 2, y: y - (ny * w) / 2 });
      borsteA.push({ x: x + nx * (w / 2 + 3), y: y + ny * (w / 2 + 3) });
      borsteB.push({ x: x - nx * (w / 2 + 4.5), y: y - ny * (w / 2 + 4.5) });
    }
  }

  const f = (p: Punkt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  const flaeche = `M${links.map(f).join('L')}L${rechtsSeite.reverse().map(f).join('L')}Z`;
  const linie = (pkt: Punkt[]) => `M${pkt.map(f).join('L')}`;
  const tupfer = punkte
    .slice(1, -1)
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${breit ? 6.5 : 5}"/>`)
    .join('');

  // Als Bild erbt das SVG keine Farbe von der Seite, darum steht sie hier direkt drin
  const farbe = getComputedStyle(weg).color;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" color="${farbe}" width="${B}" height="${H}" viewBox="0 0 ${B} ${H}" fill="currentColor">
      <defs>
        <filter id="tusche" filterUnits="userSpaceOnUse" x="0" y="-10" width="${B}" height="${H + 20}">
          <!-- raue Ränder -->
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="grob"/>
          <feDisplacementMap in="SourceGraphic" in2="grob" scale="5" xChannelSelector="R" yChannelSelector="G" result="rau"/>
          <!-- trockene Stellen: feine Längsstreifen, an denen die Tusche aussetzt -->
          <feTurbulence type="fractalNoise" baseFrequency="0.3 0.012" numOctaves="2" seed="9" result="streifen"/>
          <feColorMatrix in="streifen" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -14 9.6" result="maske"/>
          <feComposite in="rau" in2="maske" operator="in"/>
        </filter>
      </defs>
      <g filter="url(#tusche)">
        <path d="${flaeche}"/>
        <path d="${linie(borsteA)}" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="90 260 150 340" opacity="0.8"/>
        <path d="${linie(borsteB)}" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="0 180 110 420 70 300" opacity="0.65"/>
        ${tupfer}
      </g>
    </svg>`;
  void alsBild(ziel, svg, B, H);

  // Jede Station blendet ein, sobald der Strich bei ihr ankommt
  stationen.forEach((li, i) => {
    const y = punkte[i + 1].y;
    li.style.setProperty('--ab', ((y - 30) / H).toFixed(4));
    li.style.setProperty('--bis', ((y + 50) / H).toFixed(4));
  });
}

document.querySelectorAll<HTMLElement>('[data-weg]').forEach((weg) => {
  let breite = 0;
  let hoehe = 0;
  new ResizeObserver(() => {
    // Nur neu zeichnen, wenn sich die Größe wirklich geändert hat
    if (weg.clientWidth === breite && weg.clientHeight === hoehe) return;
    breite = weg.clientWidth;
    hoehe = weg.clientHeight;
    zeichne(weg);
  }).observe(weg);
});
