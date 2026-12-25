// Presentación de resultados y lecturas. No recalcula nada: solo formatea datos del motor.
const FIELDS = [
  ['maxAltitude', 'Altura máxima (H)', 'm', 0],
  ['flightTime', 'Tiempo de vuelo (T)', 's', 1],
  ['range', 'Alcance horizontal (R)', 'm', 0],
  ['maxSpeed', 'Velocidad máxima', 'm/s', 1],
  ['burnoutSpeed', 'Velocidad al fin de combustión', 'm/s', 1],
  ['maxAccelerationG', 'Aceleración máxima', 'g', 2],
  ['burnoutAltitude', 'Altitud al fin de combustión', 'm', 0],
  ['timeToApogee', 'Tiempo hasta el apogeo', 's', 1],
  ['burnTime', 'Tiempo de combustión', 's', 1],
  ['burnoutMass', 'Masa al fin de combustión', 'kg', 1],
  ['horizontalDistance', 'Distancia horizontal recorrida', 'm', 0],
  ['maxDynamicPressure', 'Presión dinámica máxima (Max Q)', 'Pa', 0],
  ['twr', 'Relación empuje/peso (TWR)', '-', 2],
  ['impactSpeed', 'Velocidad de impacto', 'm/s', 1],
];

const fmt = (v, digits) => (v === null || v === undefined || Number.isNaN(v) ? '—' : Number(v).toFixed(digits));

export function renderResults(container, sim) {
  const rows = FIELDS.map(([key, label, unit, digits]) =>
    `<tr><th>${label}</th><td>${fmt(sim.results[key], digits)}</td><td class="unit">${unit}</td></tr>`
  ).join('');
  const note = sim.status === 'impact'
    ? ''
    : '<p class="warn">La simulación no llegó a impacto dentro del tiempo máximo.</p>';
  container.innerHTML = `<table class="results">${rows}</table>${note}`;
}

export function renderIdeal(container, { H, T, R }) {
  container.innerHTML = `
    <table class="results">
      <tr><th>Altura máxima, H = v₀² sen²θ / 2g</th><td>${fmt(H, 1)}</td><td class="unit">m</td></tr>
      <tr><th>Tiempo de vuelo, T = 2 v₀ sen θ / g</th><td>${fmt(T, 2)}</td><td class="unit">s</td></tr>
      <tr><th>Alcance, R = v₀² sen 2θ / g</th><td>${fmt(R, 1)}</td><td class="unit">m</td></tr>
    </table>`;
}

// Estado del cohete en el instante seleccionado (datos de la traza).
export function renderReadout(container, s) {
  container.innerHTML = `
    <dl class="readout">
      <div><dt>Tiempo</dt><dd>${fmt(s.t, 2)} s</dd></div>
      <div><dt>Posición X</dt><dd>${fmt(s.x, 0)} m</dd></div>
      <div><dt>Altitud</dt><dd>${fmt(s.y, 0)} m</dd></div>
      <div><dt>Velocidad</dt><dd>${fmt(s.speed, 1)} m/s</dd></div>
      <div><dt>Vx / Vy</dt><dd>${fmt(s.vx, 1)} / ${fmt(s.vy, 1)} m/s</dd></div>
      <div><dt>Aceleración</dt><dd>${fmt(s.accel / 9.80665, 2)} g</dd></div>
      <div><dt>Masa</dt><dd>${fmt(s.mass, 1)} kg</dd></div>
      <div><dt>Empuje</dt><dd>${fmt(s.thrust, 0)} N</dd></div>
      <div><dt>Presión dinámica</dt><dd>${fmt(s.dynamicPressure, 0)} Pa</dd></div>
    </dl>`;
}
