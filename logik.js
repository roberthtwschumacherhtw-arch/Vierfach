// Spielregeln ohne Oberfläche (auch von test.mjs benutzt).
const FARBEN = ['r', 'b', 'g', 'y'];
const RAD = ['r', 'b', 'w', 'g', 'y', 's']; // w = selbst wählen, s = Gegner wählt

const PLAETTCHEN = { kurz: [2, 2, 0, 0], normal: [2, 2, 2, 0], lang: [3, 3, 2, 0] };
const WEITER = 0.1; // etwa jede zehnte Karte ist „Weitergeben“

// Jedes Team bekommt sein eigenes, geheimes Plättchen: Ziel und gesammelte Sterne.
function plaettchen(laenge, zufall = Math.random) {
  const mengen = [...PLAETTCHEN[laenge]];
  for (let i = mengen.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [mengen[i], mengen[j]] = [mengen[j], mengen[i]];
  }
  return { ziel: Object.fromEntries(FARBEN.map((f, i) => [f, mengen[i]])), sterne: { r: 0, b: 0, g: 0, y: 0 } };
}

function neuesSpiel(namen, laenge) {
  return { teams: namen.map(name => ({ name, platte: plaettchen(laenge) })),
    dran: 0, benutzt: { r: [], b: [], g: [], y: [] }, sieger: null };
}

const offen = (s, t = s.dran) => FARBEN.filter(f => s.teams[t].platte.sterne[f] < s.teams[t].platte.ziel[f]);
const naechstes = s => (s.dran + 1) % s.teams.length;

// Jedes Plättchen wandert samt Sternen ein Team weiter.
function weitergeben(s) {
  const alt = s.teams.map(t => t.platte);
  s.teams.forEach((t, i) => t.platte = alt[(i + alt.length - 1) % alt.length]);
  s.dran = naechstes(s);
}

// Richtig: Stern und dasselbe Team dreht nochmal. Falsch: nächstes Team.
function werte(s, farbe, richtig) {
  if (!richtig) { s.dran = naechstes(s); return; }
  if (offen(s).includes(farbe)) s.teams[s.dran].platte.sterne[farbe]++;
  if (!offen(s).length) s.sieger = s.dran;
}

function ziehe(s, farbe, anzahl, zufall = Math.random) {
  if (s.benutzt[farbe].length >= anzahl) s.benutzt[farbe] = [];
  const frei = [...Array(anzahl).keys()].filter(i => !s.benutzt[farbe].includes(i));
  const i = frei[Math.floor(zufall() * frei.length)];
  s.benutzt[farbe].push(i);
  return i;
}
