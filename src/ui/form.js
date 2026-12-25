// Lectura del formulario y muestra de mensajes de validación.
const NUMERIC_FIELDS = [
  'dryMass', 'propellantMass', 'diameter', 'length',
  'thrust', 'isp', 'burnTime', 'engines',
  'cd', 'area', 'rho0',
  'launchAngle', 'thrustAngle', 'initialAltitude', 'initialSpeed', 'gravity',
];

export function readConfig(form) {
  const cfg = { name: form.elements.vehicleName.value.trim() || 'Sin nombre' };
  for (const key of NUMERIC_FIELDS) {
    // "length" es una propiedad reservada de HTMLFormControlsCollection.
    // Se usa un nombre de campo alternativo y namedItem() para leerlo sin colisiones.
    const fieldName = key === 'length' ? 'rocketLength' : key;
    const control = form.elements.namedItem(fieldName);
    cfg[key] = control ? Number(control.value) : Number.NaN;
  }
  return cfg;
}

export function showMessages(box, { errors = [], warnings = [] }) {
  box.innerHTML =
    errors.map((e) => `<p class="error">${e}</p>`).join('') +
    warnings.map((w) => `<p class="warn">${w}</p>`).join('');
}
