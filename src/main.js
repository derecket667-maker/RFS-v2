import '../styles.css';
import { simulate, validateConfig, idealProjectile } from './physics/engine.js';
import { sampleTrace } from './physics/trace.js';
import { readConfig, showMessages } from './ui/form.js';
import { renderResults, renderIdeal, renderReadout } from './ui/results.js';
import { Scene } from './ui/scene.js';
import { Chart } from './ui/charts.js';

const $ = (id) => document.getElementById(id);
const form = $('rocket-form');
const scene = new Scene($('scene'));

const charts = [
  new Chart($('c-alt'), { label: 'Altitud', unit: 'm', key: 'y' }),
  new Chart($('c-speed'), { label: 'Velocidad', unit: 'm/s', key: 'speed' }),
  new Chart($('c-accel'), { label: 'Aceleración', unit: 'm/s²', key: 'accel' }),
  new Chart($('c-mass'), { label: 'Masa', unit: 'kg', key: 'mass' }),
  new Chart($('c-vx'), { label: 'Velocidad horizontal', unit: 'm/s', key: 'vx' }),
  new Chart($('c-vy'), { label: 'Velocidad vertical', unit: 'm/s', key: 'vy' }),
  new Chart($('c-q'), { label: 'Presión dinámica', unit: 'Pa', key: 'dynamicPressure' }),
];

const SPEEDS = [0.125, 0.25, 0.5, 1, 2, 4, 8, 16];
let sim = null;        // resultado completo del motor
let simTime = 0;       // instante actual de la reproducción (s)
let playing = false;
let speedIndex = 3;    // 1x
let lastFrame = null;
let rafId = null;

function setTime(t) {
  if (!sim) return;
  simTime = Math.max(0, Math.min(t, sim.duration));
  scene.setTime(simTime);
  charts.forEach((c) => c.setTime(simTime));
  renderReadout($('readout'), sampleTrace(sim.trace, simTime));
  $('timeline').value = sim.duration > 0 ? Math.round((simTime / sim.duration) * 1000) : 0;
  $('time-label').textContent = `${simTime.toFixed(2)} / ${sim.duration.toFixed(2)} s`;
}

function frame(now) {
  if (!playing) return;
  if (lastFrame !== null) {
    setTime(simTime + ((now - lastFrame) / 1000) * SPEEDS[speedIndex]);
  }
  lastFrame = now;
  if (simTime >= sim.duration) {
    pause();
    return;
  }
  rafId = requestAnimationFrame(frame);
}

function play() {
  if (!sim) return;
  if (simTime >= sim.duration) setTime(0);
  playing = true;
  lastFrame = null;
  rafId = requestAnimationFrame(frame);
}

function pause() {
  playing = false;
  lastFrame = null;
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
}

function updateSpeedLabel() {
  $('speed-label').textContent = `${SPEEDS[speedIndex]}x`;
}

function run(event) {
  event?.preventDefault();
  const cfg = readConfig(form);
  const check = validateConfig(cfg);
  showMessages($('messages'), check);
  if (!check.valid) {
    sim = null;
    pause();
    return;
  }

  try {
    pause();
    sim = simulate(cfg, { dt: 0.01, sampleEvery: 0.05 });
  } catch (err) {
    showMessages($('messages'), { errors: [err.message] });
    return;
  }

  sim.duration = sim.trace[sim.trace.length - 1].t;
  renderResults($('results-table'), sim);
  scene.setTrace(sim.trace, sim);
  charts.forEach((c) => c.setTrace(sim.trace));
  setTime(0);
  play();
}

form.addEventListener('submit', run);
$('btn-pause').addEventListener('click', pause);
$('btn-resume').addEventListener('click', play);
$('btn-reset').addEventListener('click', () => { pause(); setTime(0); });
$('btn-faster').addEventListener('click', () => { speedIndex = Math.min(speedIndex + 1, SPEEDS.length - 1); updateSpeedLabel(); });
$('btn-slower').addEventListener('click', () => { speedIndex = Math.max(speedIndex - 1, 0); updateSpeedLabel(); });
$('zoom-in').addEventListener('click', () => scene.zoomBy(1.5));
$('zoom-out').addEventListener('click', () => scene.zoomBy(1 / 1.5));
$('view-fit').addEventListener('click', () => scene.fitView());
$('timeline').addEventListener('input', (e) => {
  if (!sim) return;
  pause();
  setTime((Number(e.target.value) / 1000) * sim.duration);
});

$('ideal-form').addEventListener('input', (e) => {
  const f = e.currentTarget.elements;
  const v0 = Number(f.v0.value);
  const theta = Number(f.theta.value);
  const g = Number(f.g.value);
  if (g > 0 && v0 >= 0 && theta >= 0 && theta <= 90) {
    renderIdeal($('ideal-results'), idealProjectile(v0, theta, g));
  }
});

updateSpeedLabel();
renderIdeal($('ideal-results'), idealProjectile(100, 45, 9.8));
