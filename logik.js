// Spielregeln ohne Oberfläche (auch von test.mjs benutzt).
const FARBEN = ['r', 'b', 'g', 'y'];
const RAD = ['r', 'b', 'w', 'g', 'y', 's']; // w = selbst wählen, s = Team rechts wählt
const UEBERRASCHUNGEN = ['weitergeben', 'tauschen', 'klauen'];
const CHANCE = 0.1; // etwa jede zehnte Karte ist eine Überraschung

// Mögliche Verteilungen je Sternzahl: bei 4 mindestens 3 Farben, bei 6 und 8 alle 4.
const VERTEILUNGEN = {
  4: [[1, 1, 1, 1], [2, 1, 1, 0]],
  6: [[2, 2, 1, 1]],
  8: [[2, 2, 2, 2], [3, 2, 2, 1]],
};

// Geheime Sammelkarte
function sammelkarte(anzahl = 6, zufall = Math.random) {
  const wahl = VERTEILUNGEN[anzahl];
  const mengen = [...wahl[Math.floor(zufall() * wahl.length)]];
  for (let i = mengen.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [mengen[i], mengen[j]] = [mengen[j], mengen[i]];
  }
  return Object.fromEntries(FARBEN.map((f, i) => [f, mengen[i]]));
}

function neuesSpiel(namen, anzahl) {
  return { teams: namen.map(name => ({ name, ziel: sammelkarte(anzahl), sterne: { r: 0, b: 0, g: 0, y: 0 } })),
    dran: 0, benutzt: { r: [], b: [], g: [], y: [] }, sieger: null };
}

const naechstes = s => (s.dran + 1) % s.teams.length;
// Reihum im Uhrzeigersinn: rechts von euch sitzt das Team, das vor euch dran war.
const rechts = s => (s.dran + s.teams.length - 1) % s.teams.length;
const komplett = t => FARBEN.every(f => t.sterne[f] >= t.ziel[f]);

// Nach jedem Zug: hat jemand gewonnen? Sonst ist das nächste Team dran.
function zugEnde(s) {
  const n = s.teams.length;
  const i = [...Array(n).keys()].map(k => (s.dran + k) % n).find(k => komplett(s.teams[k]));
  if (i === undefined) s.dran = naechstes(s); else s.sieger = i;
}

// Jede geschaffte Aufgabe bringt einen Stern, auch in einer Farbe, die man nicht braucht.
function werte(s, farbe, richtig) {
  if (richtig) s.teams[s.dran].sterne[farbe]++;
  zugEnde(s);
}

// Überraschungen: Sammelkarten wandern, die Sterne bleiben beim Team.
function weitergeben(s) {
  const alt = s.teams.map(t => t.ziel);
  s.teams.forEach((t, i) => t.ziel = alt[(i + alt.length - 1) % alt.length]);
  zugEnde(s);
}

function tauschen(s, i) {
  const a = s.teams[s.dran], b = s.teams[i];
  [a.ziel, b.ziel] = [b.ziel, a.ziel];
  zugEnde(s);
}

function klauen(s, i, farbe) {
  if (s.teams[i].sterne[farbe] > 0) {
    s.teams[i].sterne[farbe]--;
    s.teams[s.dran].sterne[farbe]++;
  }
  zugEnde(s);
}

function ziehe(s, farbe, anzahl, zufall = Math.random) {
  if (s.benutzt[farbe].length >= anzahl) s.benutzt[farbe] = [];
  const frei = [...Array(anzahl).keys()].filter(i => !s.benutzt[farbe].includes(i));
  const i = frei[Math.floor(zufall() * frei.length)];
  s.benutzt[farbe].push(i);
  return i;
}
