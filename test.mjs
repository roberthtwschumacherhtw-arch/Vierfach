// node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = n => readFileSync(new URL(n, import.meta.url), 'utf8');
const { KARTEN, FARBEN, neuesSpiel, offen, werte, ziehe } = new Function(
  lies('fragen.js') + lies('logik.js') + 'return {KARTEN,FARBEN,neuesSpiel,offen,werte,ziehe};')();

for (const f of FARBEN) {
  assert.ok(KARTEN[f].length >= 20, 'zu wenig Karten: ' + f);
  for (const k of KARTEN[f]) assert.ok(k.length === (f === 'y' ? 3 : 2) && k.every(Boolean), 'kaputte Karte ' + k);
}

const s = neuesSpiel(['A', 'B'], 'kurz');
werte(s, 'r', true);
assert.equal(s.dran, 0);
werte(s, 'r', false);
assert.equal(s.dran, 1);
werte(s, 'r', false);
for (const f of ['b', 'g']) werte(s, f, true);
assert.deepEqual(offen(s), ['y']);
assert.equal(s.sieger, null);
werte(s, 'y', true);
assert.equal(s.sieger, 0);

const n = neuesSpiel(['A', 'B'], 'normal');
assert.equal(Object.values(n.ziel).reduce((a, b) => a + b), 6);

const gezogen = new Set(Array.from({ length: 5 }, () => ziehe(s, 'r', 5)));
assert.equal(gezogen.size, 5, 'Karte doppelt');
assert.ok(ziehe(s, 'r', 5) < 5);
console.log('ok');
