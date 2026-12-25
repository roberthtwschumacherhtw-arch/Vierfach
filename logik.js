// Spielregeln ohne Oberfläche (auch von test.mjs benutzt).
const FARBEN = ['r', 'b', 'g', 'y'];
const RAD = ['r', 'b', 'w', 'g', 'y', 's']; // w = selbst wählen, s = Gegner wählt

function zielFuer(laenge, zufall = Math.random) {
  if (laenge === 'kurz') return { r: 1, b: 1, g: 1, y: 1 };
  if (laenge === 'lang') return { r: 2, b: 2, g: 2, y: 2 };
  const ziel = { r: 2, b: 2, g: 2, y: 2 };
  ziel[FARBEN[Math.floor(zufall() * 4)]] = 0; // normal: 3 Farben je 2
  return ziel;
}

function neuesSpiel(namen, laenge) {
  return { teams: namen.map(name => ({ name, sterne: { r: 0, b: 0, g: 0, y: 0 } })),
    ziel: zielFuer(laenge), dran: 0, benutzt: { r: [], b: [], g: [], y: [] }, sieger: null };
}

const offen = (s, t = s.dran) => FARBEN.filter(f => s.teams[t].sterne[f] < s.ziel[f]);
const naechstes = s => (s.dran + 1) % s.teams.length;

// Richtig: Stern und dasselbe Team dreht nochmal. Falsch: nächstes Team.
function werte(s, farbe, richtig) {
  if (!richtig) { s.dran = naechstes(s); return; }
  if (offen(s).includes(farbe)) s.teams[s.dran].sterne[farbe]++;
  if (!offen(s).length) s.sieger = s.dran;
}

function ziehe(s, farbe, anzahl, zufall = Math.random) {
  if (s.benutzt[farbe].length >= anzahl) s.benutzt[farbe] = [];
  const frei = [...Array(anzahl).keys()].filter(i => !s.benutzt[farbe].includes(i));
  const i = frei[Math.floor(zufall() * frei.length)];
  s.benutzt[farbe].push(i);
  return i;
}
