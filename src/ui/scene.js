// Visualización 2D. Dibuja el estado del cohete en el tiempo indicado a partir de la traza del motor.
// La línea de Kármán es solo una referencia visual: no interviene en la simulación.
import { sampleTrace, indexAtTime } from '../physics/trace.js';
import {
  formatAltitude, formatDistanceShort, formatMeters, niceStep, ticksBetween, KARMAN_LINE_M,
} from './view.js';

const MIN_METERS_PER_PIXEL = 0.01;
const MAX_METERS_PER_PIXEL = 1e7;

const COLORS = {
  bg: '#1b1d21',
  ground: '#2a2d33',
  groundLine: '#5a616b',
  grid: '#2a2e35',
  text: '#d6d9de',
  muted: '#9aa0a8',
  path: '#4a90d9',
  fullPath: '#4a5563',
  karman: '#e0b04a',
  impact: '#d9534f',
  apex: '#e6e6e6',
  hud: 'rgba(27, 29, 33, 0.85)',
};

export class Scene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.trace = [];
    this.result = null;
    this.apex = null;
    this.time = 0;
    this.current = null;
    this.cx = 0;              // coordenada x (m) del centro del lienzo
    this.cy = 0;              // coordenada y (m) del centro del lienzo
    this.metersPerPixel = 1;
    this.drag = null;
    this.w = 0;
    this.h = 0;
    this.bindInput();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  bindInput() {
    const c = this.canvas;

    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = c.getBoundingClientRect();
      this.zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    c.addEventListener('pointerdown', (e) => {
      this.drag = { x: e.clientX, y: e.clientY };
      c.setPointerCapture(e.pointerId);
      c.classList.add('dragging');
    });

    c.addEventListener('pointermove', (e) => {
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      this.cx -= dx * this.metersPerPixel;
      this.cy += dy * this.metersPerPixel;
      this.drag = { x: e.clientX, y: e.clientY };
      this.draw();
    });

    const endDrag = () => {
      this.drag = null;
      c.classList.remove('dragging');
    };
    c.addEventListener('pointerup', endDrag);
    c.addEventListener('pointercancel', endDrag);
  }

  setTrace(trace, result) {
    this.trace = trace;
    this.result = result;
    this.time = 0;
    this.apex = trace.reduce((m, p) => (p.y > m.y ? p : m), trace[0]);
    this.fitView();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = rect.width;
    this.h = rect.height;
    this.draw();
  }

  // Encuadra la trayectoria completa: desde el suelo hasta la altura máxima y el alcance.
  fitView() {
    if (!this.w) return;
    let xMin = 0;
    let xMax = 0;
    let yMax = 0;
    for (const p of this.trace) {
      if (p.x < xMin) xMin = p.x;
      if (p.x > xMax) xMax = p.x;
      if (p.y > yMax) yMax = p.y;
    }
    const spanX = Math.max(xMax - xMin, 1);
    const spanY = Math.max(yMax, 1);
    this.cx = (xMin + xMax) / 2;
    this.cy = yMax / 2;
    this.setScale(Math.max(spanX / (this.w * 0.8), spanY / (this.h * 0.8)));
    this.draw();
  }

  setScale(metersPerPixel) {
    this.metersPerPixel = Math.min(MAX_METERS_PER_PIXEL, Math.max(MIN_METERS_PER_PIXEL, metersPerPixel || 1));
  }

  // Botones de zoom: amplía o aleja desde el centro de la vista.
  zoomBy(factor) {
    this.zoomAt(factor, this.w / 2, this.h / 2);
  }

  // Zoom anclado en un punto de la pantalla: el punto bajo el cursor no se mueve.
  zoomAt(factor, px, py) {
    const before = this.toWorld(px, py);
    this.setScale(this.metersPerPixel / factor);
    const after = this.toWorld(px, py);
    this.cx += before.x - after.x;
    this.cy += before.y - after.y;
    this.draw();
  }

  setTime(t) {
    this.time = t;
    this.draw();
  }

  toWorld(px, py) {
    return {
      x: this.cx + (px - this.w / 2) * this.metersPerPixel,
      y: this.cy - (py - this.h / 2) * this.metersPerPixel,
    };
  }

  toScreen(x, y) {
    return {
      sx: this.w / 2 + (x - this.cx) / this.metersPerPixel,
      sy: this.h / 2 - (y - this.cy) / this.metersPerPixel,
    };
  }

  draw() {
    const { ctx, w, h } = this;
    if (!w) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.font = '12px monospace';
    ctx.textBaseline = 'alphabetic';

    this.drawGrid();
    this.drawGround();
    this.drawKarman();

    if (this.trace.length) {
      this.current = sampleTrace(this.trace, this.time);
      this.drawFullPath();
      this.drawTraveledPath();
      this.drawApex();
      this.drawImpact();
      this.drawRocket();
      this.drawHud();
    }
    this.drawScale();
  }

  drawGrid() {
    const { ctx, w, h } = this;
    const step = niceStep(this.metersPerPixel * 110);
    const topLeft = this.toWorld(0, 0);
    const bottomRight = this.toWorld(w, h);
    const xs = ticksBetween(topLeft.x, bottomRight.x, step);
    const ys = ticksBetween(bottomRight.y, topLeft.y, step);

    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = COLORS.grid;
    ctx.beginPath();
    for (const x of xs) {
      const { sx } = this.toScreen(x, 0);
      ctx.moveTo(sx + 0.5, 0);
      ctx.lineTo(sx + 0.5, h);
    }
    for (const y of ys) {
      const { sy } = this.toScreen(0, y);
      ctx.moveTo(0, sy + 0.5);
      ctx.lineTo(w, sy + 0.5);
    }
    ctx.stroke();

    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = 'left';
    for (const x of xs) {
      const { sx } = this.toScreen(x, 0);
      ctx.fillText(formatDistanceShort(x), sx + 4, h - 6);
    }
    for (const y of ys) {
      const { sy } = this.toScreen(0, y);
      ctx.fillText(formatDistanceShort(y), 6, sy - 4);
    }
    ctx.restore();
  }

  drawGround() {
    const { ctx, w, h } = this;
    const gy = this.toScreen(0, 0).sy;
    if (gy >= h) return;
    const top = Math.max(gy, 0);
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, top, w, h - top);
    if (gy >= 0) {
      ctx.save();
      ctx.strokeStyle = COLORS.groundLine;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, gy + 0.5);
      ctx.lineTo(w, gy + 0.5);
      ctx.stroke();
      ctx.fillStyle = COLORS.muted;
      ctx.textAlign = 'center';
      ctx.fillText('Superficie terrestre', w / 2, gy + 16);
      ctx.restore();
    }
  }

  // Referencia visual discontinua; no detiene ni limita el cohete.
  drawKarman() {
    const { ctx, w, h } = this;
    const { sy } = this.toScreen(0, KARMAN_LINE_M);
    if (sy < 0 || sy > h) return;
    ctx.save();
    ctx.strokeStyle = COLORS.karman;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(0, sy + 0.5);
    ctx.lineTo(w, sy + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = COLORS.karman;
    ctx.textAlign = 'right';
    ctx.fillText(`Línea de Kármán · ${formatMeters(KARMAN_LINE_M)}`, w - 8, sy - 6);
    ctx.restore();
  }

  // Trayectoria completa, en trazo discontinuo y tenue.
  drawFullPath() {
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = COLORS.fullPath;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    this.trace.forEach((p, i) => {
      const { sx, sy } = this.toScreen(p.x, p.y);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    ctx.restore();
  }

  // Tramo ya recorrido hasta el instante actual.
  drawTraveledPath() {
    const { ctx, current: now } = this;
    const end = indexAtTime(this.trace, this.time);
    ctx.save();
    ctx.strokeStyle = COLORS.path;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= end; k++) {
      const { sx, sy } = this.toScreen(this.trace[k].x, this.trace[k].y);
      if (k === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    const cur = this.toScreen(now.x, now.y);
    ctx.lineTo(cur.sx, cur.sy);
    ctx.stroke();
    ctx.restore();
  }

  drawApex() {
    if (!this.apex) return;
    const { ctx } = this;
    const { sx, sy } = this.toScreen(this.apex.x, this.apex.y);
    ctx.save();
    ctx.fillStyle = COLORS.apex;
    ctx.beginPath();
    ctx.arc(sx, sy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillText(`APOGEO ${formatAltitude(this.apex.y)}`, sx + 6, sy - 6);
    ctx.restore();
  }

  drawImpact() {
    const r = this.result;
    if (r?.status !== 'impact') return;
    const { ctx } = this;
    const range = r.results.range;
    const { sx, sy } = this.toScreen(range, 0);
    ctx.save();
    ctx.strokeStyle = COLORS.impact;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy - 6);
    ctx.lineTo(sx + 6, sy + 6);
    ctx.moveTo(sx + 6, sy - 6);
    ctx.lineTo(sx - 6, sy + 6);
    ctx.stroke();
    ctx.fillStyle = COLORS.impact;
    ctx.textAlign = 'left';
    ctx.fillText(`IMPACTO ${formatDistanceShort(range)}`, sx + 8, sy - 8);
    ctx.restore();
  }

  // Cohete orientado según la velocidad instantánea (triángulo).
  drawRocket() {
    const { ctx, current: now } = this;
    const { sx, sy } = this.toScreen(now.x, now.y);
    const heading = Math.atan2(now.vy, now.vx);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-heading);
    ctx.fillStyle = COLORS.text;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, 4);
    ctx.lineTo(-6, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawHud() {
    const { ctx, current: now } = this;
    ctx.save();
    ctx.fillStyle = COLORS.hud;
    ctx.fillRect(6, 6, 232, 62);
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'left';
    ctx.fillText(`t ${now.t.toFixed(2)} s`, 12, 22);
    ctx.fillText(`Altitud ${formatAltitude(now.y)}`, 12, 38);
    ctx.fillText(`Velocidad ${now.speed.toFixed(1)} m/s`, 12, 54);
    ctx.restore();
  }

  drawScale() {
    const { ctx, w, h } = this;
    const text = `Escala: 100 px = ${formatDistanceShort(this.metersPerPixel * 100)}`;
    ctx.save();
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = 'right';
    ctx.fillText(text, w - 8, h - 8);
    ctx.restore();
  }
}
