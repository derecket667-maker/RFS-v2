import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampleTrace, indexAtTime } from '../src/physics/trace.js';

const trace = [
  { t: 0, x: 0, y: 0 },
  { t: 1, x: 10, y: 4 },
  { t: 2, x: 20, y: 8 },
];

test('sampleTrace interpola entre muestras', () => {
  const s = sampleTrace(trace, 0.5);
  assert.equal(s.x, 5);
  assert.equal(s.y, 2);
});

test('sampleTrace respeta los extremos de la traza', () => {
  assert.equal(sampleTrace(trace, -1).x, 0);
  assert.equal(sampleTrace(trace, 99).x, 20);
});

test('indexAtTime devuelve la muestra anterior o igual', () => {
  assert.equal(indexAtTime(trace, 1.5), 1);
  assert.equal(indexAtTime(trace, 2), 2);
});
