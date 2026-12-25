// Funciones puras de formato y escala para la visualización 2D. No usan el DOM.

// Referencia visual (no es un límite físico de la simulación).
export const KARMAN_LINE_M = 100000;

const NBSP = '\u00a0';

function groupThousands(intStr) {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

// Número con coma decimal y separador de miles de espacio.
export function formatNumber(value, maxDecimals = 0) {
  const [int, frac = ''] = Math.abs(value).toFixed(maxDecimals).split('.');
  const digits = frac.replace(/0+$/, '');
  const negative = value < 0 && (int !== '0' || digits !== '');
  return (negative ? '-' : '') + groupThousands(int) + (digits ? `,${digits}` : '');
}

// Metros completos con separador de miles: 100000 -> "100 000 m".
export function formatMeters(m) {
  return `${formatNumber(Math.round(m))} m`;
}

// Altitud: metros por debajo de 1 000 m; por encima, km y m a la vez.
export function formatAltitude(m) {
  const total = Math.round(Math.abs(m));
  const sign = m < 0 && total > 0 ? '-' : '';
  if (total < 1000) return `${sign}${total} m`;
  const km = Math.floor(total / 1000);
  const rest = total % 1000;
  return `${sign}${formatNumber(km)} km ${rest} m`;
}

// Distancia corta para etiquetas de la cuadrícula y del alcance.
export function formatDistanceShort(m) {
  if (Math.abs(m) < 1000) return `${formatNumber(m, 1)} m`;
  return `${formatNumber(m / 1000, 2)} km`;
}

// Paso "redondo" (1, 2 o 5 × 10^n) que se acerca al valor bruto.
export function niceStep(raw) {
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nice * exp;
}

// Múltiplos del paso comprendidos entre a y b (ambos incluidos).
export function ticksBetween(a, b, step) {
  if (!(step > 0)) return [];
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const first = Math.ceil(lo / step);
  const last = Math.floor(hi / step);
  if (last - first > 500) return [];
  const out = [];
  for (let i = first; i <= last; i++) out.push(i === 0 ? 0 : i * step);
  return out;
}
