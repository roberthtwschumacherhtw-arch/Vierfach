// node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = n => readFileSync(new URL(n, import.meta.url), 'utf8');
const { KARTEN, FARBEN, neuesSpiel, offen, werte, weitergeben, ziehe } = new Function(
  lies('fragen.js') + lies('logik.js') + 'return {KARTEN,FARBEN,neuesSpiel,offen,werte,weitergeben,ziehe};')();

for (const f of FARBEN) {
  assert.ok(KARTEN[f].length >= 20, 'zu wenig Karten: ' + f);
  for (const k of KARTEN[f]) assert.ok(k.length === (f === 'y' ? 3 : 2) && k.every(Boolean), 'kaputte Karte ' + k);
}

const s = neuesSpiel(['A', 'B'], 'kurz');
s.teams[0].platte.ziel = { r: 1, b: 1, g: 1, y: 0 };
werte(s, 'y', true); // nicht gebraucht: zählt nicht, Team bleibt dran
assert.equal(s.teams[0].platte.sterne.y, 0);
assert.equal(s.dran, 0);
werte(s, 'r', true);
werte(s, 'r', false);
assert.equal(s.dran, 1);
werte(s, 'r', false);
for (const f of ['b', 'g']) werte(s, f, true);
assert.equal(s.sieger, 0);

for (const [laenge, summe] of [['kurz', 4], ['normal', 6], ['lang', 8]]) {
  const ziel = neuesSpiel(['A', 'B'], laenge).teams[1].platte.ziel;
  assert.equal(Object.values(ziel).reduce((a, b) => a + b), summe);
}

const w = neuesSpiel(['A', 'B', 'C'], 'normal');
const platten = w.teams.map(t => t.platte);
weitergeben(w);
assert.deepEqual(w.teams.map(t => platten.indexOf(t.platte)), [2, 0, 1]);
assert.equal(w.dran, 1);

const gezogen = new Set(Array.from({ length: 5 }, () => ziehe(s, 'r', 5)));
assert.equal(gezogen.size, 5, 'Karte doppelt');
assert.ok(ziehe(s, 'r', 5) < 5);
console.log('ok');
