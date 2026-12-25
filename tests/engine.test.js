import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulate, idealProjectile, validateConfig, G0 } from '../src/physics/engine.js';

// Cohete sin propelente y sin aire: debe comportarse como proyectil ideal
const ballistic = {
  dryMass: 100, propellantMass: 0, thrust: 1000, isp: 250, burnTime: 10,
  engines: 1, thrustAngle: 45, diameter: 0.5, length: 5,
  cd: 0, area: 1, rho0: 0, gravity: 9.8,
  launchAngle: 45, initialAltitude: 0, initialSpeed: 100,
};

const rel = (a, b) => Math.abs(a - b) / Math.abs(b);

test('trayectoria balística coincide con la fórmula ideal (H, T, R)', () => {
  const ideal = idealProjectile(100, 45, 9.8);
  const { results, status } = simulate(ballistic, { dt: 0.001 });
  assert.equal(status, 'impact');
  assert.ok(rel(results.maxAltitude, ideal.H) < 1e-3, `H: ${results.maxAltitude} vs ${ideal.H}`);
  assert.ok(rel(results.flightTime, ideal.T) < 1e-3, `T: ${results.flightTime} vs ${ideal.T}`);
  assert.ok(rel(results.range, ideal.R) < 1e-3, `R: ${results.range} vs ${ideal.R}`);
});

test('la masa solo disminuye por consumo de propelente y el balance de masa se cumple', () => {
  const cfg = {
    ...ballistic, dryMass: 100, propellantMass: 500, thrust: 10000, isp: 300, burnTime: 60,
    thrustAngle: 90, launchAngle: 90, cd: 0.3, area: 0.2, rho0: 1.225,
  };
  const { results, trace } = simulate(cfg, { dt: 0.01, maxTime: 200 });
  const mdot = 10000 / (300 * G0);
  const expectedBurnoutMass = 600 - mdot * 60;
  assert.ok(results.burnoutMass !== null, 'debe existir fin de combustión');
  assert.ok(Math.abs(results.burnoutMass - expectedBurnoutMass) < 1e-6);
  assert.ok(results.massBalanceError < 1e-6);
  for (let i = 1; i < trace.length; i++) {
    assert.ok(trace[i].mass <= trace[i - 1].mass + 1e-12, 'la masa no debe aumentar');
    assert.ok(trace[i].mass >= cfg.dryMass - 1e-12, 'la masa no debe bajar de la masa seca');
  }
});

test('el consumo es exacto aunque el fin de combustión no caiga en un múltiplo de dt', () => {
  // burnTime = 60.005 s con dt = 0.01: el último paso cruza el instante de corte
  const cfg = {
    ...ballistic, dryMass: 100, propellantMass: 500, thrust: 10000, isp: 300, burnTime: 60.005,
    thrustAngle: 90, launchAngle: 90, cd: 0, area: 1, rho0: 0,
  };
  const { results } = simulate(cfg, { dt: 0.01, maxTime: 200 });
  const mdot = 10000 / (300 * G0);
  assert.ok(Math.abs(results.burnoutMass - (600 - mdot * 60.005)) < 1e-6);
  assert.ok(results.massBalanceError < 1e-6);
});

test('la resistencia aerodinámica reduce el alcance', () => {
  const vacuum = simulate(ballistic, { dt: 0.001 }).results.range;
  const drag = simulate({ ...ballistic, cd: 0.5, area: 0.2, rho0: 1.225 }, { dt: 0.001 }).results.range;
  assert.ok(drag < vacuum);
});

test('la simulación termina en impacto con el suelo', () => {
  const { status, results } = simulate(ballistic, { dt: 0.01 });
  assert.equal(status, 'impact');
  assert.ok(results.impactSpeed > 0);
});

test('un cohete con TWR < 1 no despega y se advierte', () => {
  const heavy = { ...ballistic, thrust: 100, propellantMass: 50 };
  const check = validateConfig(heavy);
  assert.equal(check.valid, true);
  assert.ok(check.warnings.some((w) => w.includes('TWR')));
});

test('la validación rechaza datos físicamente inválidos', () => {
  assert.equal(validateConfig({ ...ballistic, dryMass: -5 }).valid, false);
  assert.equal(validateConfig({ ...ballistic, launchAngle: 120 }).valid, false);
  assert.equal(validateConfig({ ...ballistic, engines: 0 }).valid, false);
  assert.throws(() => simulate({ ...ballistic, dryMass: 0 }));
});

test('el último punto de la traza conserva la velocidad real de impacto', () => {
  const { trace, results } = simulate(ballistic, { dt: 0.01, sampleEvery: 0.05 });
  const last = trace.at(-1);
  assert.ok(Math.abs(last.t - results.flightTime) < 1e-10);
  assert.ok(Math.abs(last.speed - results.impactSpeed) < 1e-8);
  assert.ok(last.vy < 0, 'la componente vertical debe indicar descenso');
});

test('la validación rechaza valores infinitos o no numéricos', () => {
  assert.equal(validateConfig({ ...ballistic, thrust: Infinity }).valid, false);
  assert.equal(validateConfig({ ...ballistic, area: NaN }).valid, false);
});

test('la simulación rechaza pasos de integración inválidos', () => {
  assert.throws(() => simulate(ballistic, { dt: 0 }), /dt/);
  assert.throws(() => simulate(ballistic, { dt: -1 }), /dt/);
});
