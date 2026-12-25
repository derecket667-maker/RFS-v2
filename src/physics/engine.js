// Motor físico 2D de Rocket Flight Simulator.
// Unidades SI: m, s, kg, N. Ángulos en grados en la interfaz y en radianes internamente.

export const G0 = 9.80665;        // gravedad estándar, usada para el impulso específico (m/s²)
export const SCALE_HEIGHT = 8500; // altura de escala de la atmósfera exponencial (m)

const rad = (deg) => (deg * Math.PI) / 180;

// ---------------------------------------------------------------------------
// Validación de la configuración
// ---------------------------------------------------------------------------
export function validateConfig(c) {
  const errors = [];
  const warnings = [];
  const need = (ok, msg) => { if (!ok) errors.push(msg); };

  if (!c || typeof c !== 'object') return { valid: false, errors: ['La configuración del cohete no es válida.'], warnings };
  const numericFields = ['dryMass', 'propellantMass', 'thrust', 'isp', 'burnTime', 'engines', 'diameter', 'length', 'cd', 'area', 'rho0', 'gravity', 'launchAngle', 'thrustAngle', 'initialAltitude', 'initialSpeed'];
  for (const key of numericFields) need(Number.isFinite(c[key]), `El parámetro ${key} debe ser un número finito.`);

  need(c.dryMass > 0, 'La masa seca debe ser mayor que 0.');
  need(c.propellantMass >= 0, 'La masa de propelente no puede ser negativa.');
  need(c.thrust > 0, 'El empuje del motor debe ser mayor que 0.');
  need(c.isp > 0, 'El impulso específico debe ser mayor que 0.');
  need(c.burnTime >= 0, 'El tiempo de combustión no puede ser negativo.');
  need(Number.isInteger(c.engines) && c.engines >= 1, 'El número de motores debe ser un entero mayor o igual que 1.');
  need(c.diameter > 0, 'El diámetro debe ser mayor que 0.');
  need(c.length > 0, 'La longitud debe ser mayor que 0.');
  need(c.cd >= 0, 'El coeficiente Cd no puede ser negativo.');
  need(c.area > 0, 'El área de referencia debe ser mayor que 0.');
  need(c.rho0 >= 0, 'La densidad atmosférica no puede ser negativa.');
  need(c.gravity > 0, 'La gravedad debe ser mayor que 0.');
  need(c.launchAngle >= 0 && c.launchAngle <= 90, 'El ángulo de lanzamiento debe estar entre 0° y 90°.');
  need(Number.isFinite(c.thrustAngle), 'El ángulo de orientación del empuje debe ser un número.');
  need(c.initialAltitude >= 0, 'La altitud inicial no puede ser negativa.');
  need(c.initialSpeed >= 0, 'La velocidad inicial no puede ser negativa.');

  if (errors.length === 0) {
    const m0 = c.dryMass + c.propellantMass;
    const totalThrust = c.thrust * c.engines;
    const twr = totalThrust / (m0 * c.gravity);
    const mdot = totalThrust / (c.isp * G0);

    if (c.propellantMass === 0) {
      warnings.push('Sin propelente: el cohete no tiene fase propulsada.');
    } else if (c.propellantMass / mdot < c.burnTime) {
      warnings.push(
        `El propelente se agota a los ${(c.propellantMass / mdot).toFixed(1)} s, antes del tiempo de combustión configurado. El motor se detendrá al agotarse.`
      );
    }
    if (twr < 1) warnings.push(`TWR = ${twr.toFixed(2)} < 1: el cohete no podrá despegar.`);
    if (c.diameter > c.length) warnings.push('El diámetro es mayor que la longitud. Revisa la geometría.');
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ---------------------------------------------------------------------------
// Atmósfera y preparación de parámetros
// ---------------------------------------------------------------------------
export function atmosphereDensity(altitude, rho0) {
  return rho0 * Math.exp(-Math.max(altitude, 0) / SCALE_HEIGHT);
}

function prepare(c) {
  const totalThrust = c.thrust * c.engines;
  const mdot = totalThrust / (c.isp * G0);
  const tBurn = c.propellantMass > 0 ? Math.min(c.burnTime, c.propellantMass / mdot) : 0;
  return {
    totalThrust,
    mdot,
    tBurn,
    dry: c.dryMass,
    cd: c.cd,
    area: c.area,
    rho0: c.rho0,
    gravity: c.gravity,
    thrustAngle: rad(c.thrustAngle),
  };
}

// Derivadas del estado, con las fuerzas para trazabilidad.
function derivatives(s, p, burning = s.t < p.tBurn) {
  const v = Math.hypot(s.vx, s.vy);
  const rho = atmosphereDensity(s.y, p.rho0);
  const dragMag = 0.5 * rho * v * v * p.cd * p.area;
  const dragX = v > 0 ? (-dragMag * s.vx) / v : 0;
  const dragY = v > 0 ? (-dragMag * s.vy) / v : 0;

  const thrust = burning ? p.totalThrust : 0;

  return {
    dx: s.vx,
    dy: s.vy,
    dvx: (thrust * Math.cos(p.thrustAngle) + dragX) / s.m,
    dvy: (thrust * Math.sin(p.thrustAngle) + dragY) / s.m - p.gravity,
    dm: burning ? -p.mdot : 0,
    dt: 1,
    thrust,
    drag: dragMag,
    rho,
  };
}

// Paso de Runge-Kutta de cuarto orden.
function rk4Step(s, h, p) {
  // El paso se recorta para no cruzar el fin de combustión, así que el estado
  // de propulsión se decide una sola vez al inicio del paso y se mantiene en las 4 etapas.
  const burning = s.t < p.tBurn - 1e-12;
  const move = (st, k, f) => ({
    x: st.x + f * k.dx,
    y: st.y + f * k.dy,
    vx: st.vx + f * k.dvx,
    vy: st.vy + f * k.dvy,
    m: st.m + f * k.dm,
    t: st.t + f * k.dt,
  });

  const k1 = derivatives(s, p, burning);
  const k2 = derivatives(move(s, k1, h / 2), p, burning);
  const k3 = derivatives(move(s, k2, h / 2), p, burning);
  const k4 = derivatives(move(s, k3, h), p, burning);

  const w = h / 6;
  return {
    x: s.x + w * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx),
    y: s.y + w * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy),
    vx: s.vx + w * (k1.dvx + 2 * k2.dvx + 2 * k3.dvx + k4.dvx),
    vy: s.vy + w * (k1.dvy + 2 * k2.dvy + 2 * k3.dvy + k4.dvy),
    m: Math.max(s.m + w * (k1.dm + 2 * k2.dm + 2 * k3.dm + k4.dm), p.dry),
    t: s.t + h,
  };
}

function snapshot(st, p) {
  const d = derivatives(st, p);
  const speed = Math.hypot(st.vx, st.vy);
  return {
    t: st.t,
    x: st.x,
    y: st.y,
    vx: st.vx,
    vy: st.vy,
    speed,
    mass: st.m,
    thrust: d.thrust,
    ax: d.dvx,
    ay: d.dvy,             // incluye la gravedad
    accel: Math.hypot(d.dvx, d.dvy),
    dynamicPressure: 0.5 * d.rho * speed * speed,
  };
}

// ---------------------------------------------------------------------------
// Simulación completa
// ---------------------------------------------------------------------------
export function simulate(config, options = {}) {
  const check = validateConfig(config);
  if (!check.valid) throw new Error(check.errors.join(' '));

  const p = prepare(config);
  const dt = options.dt ?? 0.01;
  const maxTime = options.maxTime ?? 3600;
  const sampleEvery = options.sampleEvery ?? 0.05;
  if (!Number.isFinite(dt) || dt <= 0) throw new Error('El paso de integración dt debe ser mayor que 0.');
  if (!Number.isFinite(maxTime) || maxTime <= 0) throw new Error('El tiempo máximo debe ser mayor que 0.');
  if (!Number.isFinite(sampleEvery) || sampleEvery <= 0) throw new Error('El intervalo de muestreo debe ser mayor que 0.');

  const th0 = rad(config.launchAngle);
  const v0 = config.initialSpeed;
  const m0 = config.dryMass + config.propellantMass;

  let s = {
    x: 0,
    y: config.initialAltitude,
    vx: v0 * Math.cos(th0),
    vy: v0 * Math.sin(th0),
    m: m0,
    t: 0,
  };

  const trace = [snapshot(s, p)];
  let nextSample = sampleEvery;

  let maxAltitude = s.y;
  let timeToApogee = null;
  const initialSnapshot = snapshot(s, p);
  let maxSpeed = initialSnapshot.speed;
  let maxAccel = initialSnapshot.accel;
  let maxQ = initialSnapshot.dynamicPressure;
  let horizontalPath = 0;
  let burnout = null;
  let impact = null;

  while (s.t < maxTime) {
    // Ajustar el paso para caer exactamente en el fin de combustión
    let h = dt;
    if (s.t < p.tBurn && s.t + h > p.tBurn) h = p.tBurn - s.t;

    const next = rk4Step(s, h, p);

    // Impacto con el suelo, interpolado linealmente dentro del paso
    if (next.y <= 0 && next.vy <= 0) {
      const f = s.y > 0 ? s.y / (s.y - next.y) : 0;
      const impactState = {
        x: s.x + f * (next.x - s.x),
        y: 0,
        vx: s.vx + f * (next.vx - s.vx),
        vy: s.vy + f * (next.vy - s.vy),
        m: s.m + f * (next.m - s.m),
        t: s.t + f * h,
      };
      impact = { ...impactState, speed: Math.hypot(impactState.vx, impactState.vy) };
      horizontalPath += ((Math.abs(s.vx) + Math.abs(impactState.vx)) / 2) * (f * h);
      break;
    }

    horizontalPath += ((Math.abs(s.vx) + Math.abs(next.vx)) / 2) * h;

    // Apogeo: primer cambio de signo de vy de positivo a no positivo
    if (timeToApogee === null && s.vy > 0 && next.vy <= 0) {
      const f = s.vy / (s.vy - next.vy);
      timeToApogee = s.t + f * h;
    }

    if (next.y > maxAltitude) maxAltitude = next.y;

    if (!burnout && p.tBurn > 0 && next.t >= p.tBurn - 1e-9) {
      burnout = snapshot(next, p);
    }

    const snap = snapshot(next, p);
    maxSpeed = Math.max(maxSpeed, snap.speed);
    maxAccel = Math.max(maxAccel, snap.accel);
    maxQ = Math.max(maxQ, snap.dynamicPressure);

    if (next.t >= nextSample - 1e-12) {
      trace.push(snap);
      nextSample += sampleEvery;
    }

    s = next;
  }

  // Último punto de la traza: estado final (impacto o tiempo máximo)
  const last = impact
    ? snapshot({ x: impact.x, y: 0, vx: impact.vx, vy: impact.vy, m: impact.m, t: impact.t }, p)
    : snapshot(s, p);
  if (trace[trace.length - 1].t < last.t) trace.push(last);

  // Balance de masa: la masa debe coincidir con m0 menos el propelente consumido hasta s.t
  const tStop = Math.min(s.t, p.tBurn);
  const expectedMass = Math.max(m0 - p.mdot * tStop, config.dryMass);
  const massBalanceError = Math.abs(expectedMass - s.m);

  const finalTime = impact ? impact.t : s.t;

  return {
    status: impact ? 'impact' : 'timeout',
    results: {
      maxAltitude,                                              // m
      timeToApogee,                                             // s (null si no hay apogeo)
      flightTime: finalTime,                                    // s
      range: impact ? impact.x : s.x,                           // m
      horizontalDistance: horizontalPath,                       // m
      maxSpeed,                                                 // m/s
      maxAcceleration: maxAccel,                                // m/s²
      maxAccelerationG: maxAccel / G0,                          // g
      maxDynamicPressure: maxQ,                                 // Pa
      burnTime: p.tBurn,                                        // s
      burnoutAltitude: burnout ? burnout.y : null,              // m
      burnoutSpeed: burnout ? burnout.speed : null,             // m/s
      burnoutMass: burnout ? burnout.mass : null,               // kg
      twr: p.totalThrust / (m0 * config.gravity),               // -
      massBalanceError,                                         // kg (debe ser ~0)
      impactSpeed: impact ? impact.speed : null,                // m/s
    },
    trace,
  };
}

// ---------------------------------------------------------------------------
// Calculadora de referencia: movimiento parabólico ideal (sin propulsión ni aire)
// ---------------------------------------------------------------------------
export function idealProjectile(v0, thetaDeg, g = G0) {
  const th = rad(thetaDeg);
  return {
    H: (v0 * v0 * Math.sin(th) ** 2) / (2 * g), // m
    T: (2 * v0 * Math.sin(th)) / g,             // s
    R: (v0 * v0 * Math.sin(2 * th)) / g,        // m
  };
}
