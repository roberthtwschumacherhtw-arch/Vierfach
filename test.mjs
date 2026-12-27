// node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = n => readFileSync(new URL(n, import.meta.url), 'utf8');
const namen = ['KARTEN', 'FARBEN', 'neuesSpiel', 'rechts', 'werte', 'weitergeben', 'tauschen', 'klauen', 'neueKarte', 'ziehe'];
const { KARTEN, FARBEN, neuesSpiel, rechts, werte, weitergeben, tauschen, klauen, neueKarte, ziehe } =
  new Function(lies('fragen.js') + lies('logik.js') + `return {${namen}};`)();

for (const f of FARBEN) {
  assert.ok(new Set(KARTEN[f].map(k => k[1])).size >= 50, 'weniger als 50 Aufgaben: ' + f);
  const arten = Object.groupBy(KARTEN[f], k => k[0]);
  assert.equal(Object.keys(arten).length, f === 'y' ? 4 : 3, 'Aufgabenarten: ' + f);
  for (const [art, k] of Object.entries(arten)) assert.ok(k.length >= 8, 'zu wenig Karten: ' + art);
  for (const k of KARTEN[f]) assert.ok(k.length === (f === 'b' ? 3 : 2) && k.every(Boolean), 'kaputte Karte ' + k);
}

for (const [anzahl, mindestFarben] of [[4, 4], [6, 4], [8, 4]]) {
  for (let i = 0; i < 200; i++) {
    const mengen = Object.values(neuesSpiel(['A', 'B'], anzahl).teams[0].ziel);
    assert.equal(mengen.reduce((a, b) => a + b), anzahl);
    assert.ok(mengen.filter(Boolean).length >= mindestFarben, 'zu wenig Farben bei ' + anzahl);
  }
}

// bei 6 Marken kommen beide Muster vor
const muster = new Set(Array.from({ length: 400 }, () => Object.values(neuesSpiel(['A', 'B'], 6).teams[0].ziel).sort().join('')));
assert.deepEqual([...muster].sort(), ['1113', '1122']);

const ziel = (r, b, g, y) => ({ r, b, g, y });
const spiel = () => {
  const s = neuesSpiel(['A', 'B', 'C']);
  s.teams[0].ziel = ziel(1, 1, 0, 0);
  s.teams[1].ziel = ziel(2, 2, 2, 0);
  s.teams[2].ziel = ziel(0, 0, 2, 2);
  return s;
};

let s = spiel();
werte(s, 'y', true); // nicht gebraucht: Stern gibt es trotzdem, dann nächstes Team
assert.equal(s.teams[0].sterne.y, 1);
assert.equal(s.dran, 1);
assert.equal(rechts(s), 0);
werte(s, 'r', false);
werte(s, 'r', false);
werte(s, 'r', true);
s.dran = 0;
werte(s, 'b', true);
assert.equal(s.sieger, 0);

s = spiel();
s.teams[2].sterne = ziel(1, 1, 0, 0);
weitergeben(s); // C bekommt die Karte von A und hat sie schon voll
assert.equal(s.sieger, 2);
assert.deepEqual(s.teams[2].sterne, ziel(1, 1, 0, 0));

s = spiel();
weitergeben(s); // nach rechts: A bekommt die Karte von B
assert.deepEqual(s.teams[0].ziel, ziel(2, 2, 2, 0));
assert.deepEqual(s.teams[2].ziel, ziel(1, 1, 0, 0));

s = spiel();
s.teams[0].sterne.y = 1;
werte(s, 'r', false, 'y'); // Risikokarte verloren
assert.equal(s.teams[0].sterne.y, 0);
assert.equal(s.dran, 1);

s = spiel();
s.teams[0].ziel = ziel(2, 2, 1, 1);
neueKarte(s);
assert.equal(Object.values(s.teams[0].ziel).reduce((a, b) => a + b), 6);
assert.equal(s.dran, 1);

s = spiel();
tauschen(s, 2);
assert.deepEqual([s.teams[0].ziel, s.teams[2].ziel], [ziel(0, 0, 2, 2), ziel(1, 1, 0, 0)]);
assert.equal(s.dran, 1);

s = spiel();
s.teams[1].sterne.g = 1;
klauen(s, 1, 'g');
assert.deepEqual([s.teams[0].sterne.g, s.teams[1].sterne.g], [1, 0]);

const karten = [['A'], ['A'], ['B'], ['A'], ['A'], ['A']];
s.ohne = ['B'];
const gezogen = new Set(Array.from({ length: 5 }, () => ziehe(s, 'r', karten)));
assert.equal(gezogen.size, 5, 'Karte doppelt');
assert.ok(!gezogen.has(2), 'abgewählte Art gezogen');
assert.notEqual(ziehe(s, 'r', karten), 2);
s = neuesSpiel(['A', 'B', 'C', 'D', 'E']);
assert.equal(rechts(s), 4);
for (let i = 0; i < 5; i++) werte(s, 'r', false);
assert.equal(s.dran, 0);
console.log('ok');
