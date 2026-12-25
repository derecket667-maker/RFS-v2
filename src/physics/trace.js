// Utilidades para consultar la traza devuelta por el motor en un instante dado.
// No calculan física: solo interpolan entre muestras ya calculadas.

export function indexAtTime(trace, t) {
  let lo = 0;
  let hi = trace.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (trace[mid].t <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function sampleTrace(trace, t) {
  if (t <= trace[0].t) return { ...trace[0] };
  const last = trace[trace.length - 1];
  if (t >= last.t) return { ...last };

  const i = indexAtTime(trace, t);
  const a = trace[i];
  const b = trace[i + 1];
  const f = (t - a.t) / (b.t - a.t);

  const out = {};
  for (const k of Object.keys(a)) {
    const va = a[k];
    const vb = b[k];
    out[k] = typeof va === 'number' && typeof vb === 'number' ? va + (vb - va) * f : va;
  }
  return out;
}
