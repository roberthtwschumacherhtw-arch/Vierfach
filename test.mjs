// node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = n => readFileSync(new URL(n, import.meta.url), 'utf8');
const namen = ['KARTEN', 'FARBEN', 'neuesSpiel', 'rechts', 'werte', 'weitergeben', 'tauschen', 'klauen', 'ziehe'];
const { KARTEN, FARBEN, neuesSpiel, rechts, werte, weitergeben, tauschen, klauen, ziehe } =
  new Function(lies('fragen.js') + lies('logik.js') + `return {${namen}};`)();

for (const f of FARBEN) {
  const arten = Object.groupBy(KARTEN[f], k => k[0]);
  assert.equal(Object.keys(arten).length, 3, 'jede Farbe hat drei Aufgabenarten: ' + f);
  for (const [art, k] of Object.entries(arten)) assert.ok(k.length >= 8, 'zu wenig Karten: ' + art);
  for (const k of KARTEN[f]) assert.ok(k.length === (f === 'b' ? 3 : 2) && k.every(Boolean), 'kaputte Karte ' + k);
}

for (const [anzahl, mindestFarben] of [[4, 3], [6, 4], [8, 4]]) {
  for (let i = 0; i < 200; i++) {
    const mengen = Object.values(neuesSpiel(['A', 'B'], anzahl).teams[0].ziel);
    assert.equal(mengen.reduce((a, b) => a + b), anzahl);
    assert.ok(mengen.filter(Boolean).length >= mindestFarben, 'zu wenig Farben bei ' + anzahl);
  }
}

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
s.teams[1].sterne = ziel(1, 1, 0, 0);
weitergeben(s); // B bekommt die Karte von A und hat sie schon voll
assert.equal(s.sieger, 1);
assert.deepEqual(s.teams[1].sterne, ziel(1, 1, 0, 0));

s = spiel();
tauschen(s, 2);
assert.deepEqual([s.teams[0].ziel, s.teams[2].ziel], [ziel(0, 0, 2, 2), ziel(1, 1, 0, 0)]);
assert.equal(s.dran, 1);

s = spiel();
s.teams[1].sterne.g = 1;
klauen(s, 1, 'g');
assert.deepEqual([s.teams[0].sterne.g, s.teams[1].sterne.g], [1, 0]);

const gezogen = new Set(Array.from({ length: 5 }, () => ziehe(s, 'r', 5)));
assert.equal(gezogen.size, 5, 'Karte doppelt');
assert.ok(ziehe(s, 'r', 5) < 5);
console.log('ok');
