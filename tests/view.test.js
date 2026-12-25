import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatNumber, formatMeters, formatAltitude, formatDistanceShort, niceStep, ticksBetween, KARMAN_LINE_M,
} from '../src/ui/view.js';

test('la línea de Kármán se identifica como 100 000 m', () => {
  assert.equal(KARMAN_LINE_M, 100000);
  assert.equal(formatMeters(KARMAN_LINE_M), '100\u00a0000 m');
});

test('altitud: metros por debajo de 1 000 m', () => {
  assert.equal(formatAltitude(0), '0 m');
  assert.equal(formatAltitude(845.4), '845 m');
  assert.equal(formatAltitude(999.4), '999 m');
});

test('altitud: kilómetros y metros a la vez por encima de 1 000 m', () => {
  assert.equal(formatAltitude(1000), '1 km 0 m');
  assert.equal(formatAltitude(1999.7), '2 km 0 m');
  assert.equal(formatAltitude(12345), '12 km 345 m');
  assert.equal(formatAltitude(100000), '100 km 0 m');
});

test('distancias cortas en metros o kilómetros con coma decimal', () => {
  assert.equal(formatDistanceShort(500), '500 m');
  assert.equal(formatDistanceShort(2500), '2,5 km');
  assert.equal(formatDistanceShort(100000), '100 km');
});

test('formatNumber elimina ceros finales y agrupa miles', () => {
  assert.equal(formatNumber(2.5, 2), '2,5');
  assert.equal(formatNumber(1234567), '1\u00a0234\u00a0567');
  assert.equal(formatNumber(-0.001, 2), '0');
});

test('niceStep devuelve pasos 1, 2 o 5 por potencia de diez', () => {
  assert.equal(niceStep(3), 5);
  assert.equal(niceStep(120), 200);
  assert.equal(niceStep(0.7), 1);
  assert.equal(niceStep(1), 1);
  assert.equal(niceStep(0), 1);
  assert.equal(niceStep(NaN), 1);
});

test('ticksBetween devuelve los múltiplos del paso dentro del rango', () => {
  assert.deepEqual(ticksBetween(-3, 12, 5), [0, 5, 10]);
  assert.deepEqual(ticksBetween(12, -3, 5), [0, 5, 10]);
  assert.deepEqual(ticksBetween(0, 0, 0), []);
  assert.deepEqual(ticksBetween(0, 1e9, 1), []);
});
