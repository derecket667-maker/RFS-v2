// Gráfica de una serie de la traza, dibujada en canvas.
export class Chart {
  constructor(canvas, { label, unit, key, color = '#4a90d9' }) {
    Object.assign(this, { label, unit, key, color });
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.trace = [];
    this.time = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  setTrace(trace) {
    this.trace = trace;
    this.draw();
  }

  setTime(t) {
    this.time = t;
    this.draw();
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

  draw() {
    const { ctx, w, h, trace } = this;
    if (!w) return;
    ctx.clearRect(0, 0, w, h);
    if (trace.length < 2) return;

    const pad = { l: 56, r: 10, t: 22, b: 24 };
    const tMax = trace[trace.length - 1].t || 1;
    let vMin = 0;
    let vMax = 0;
    for (const p of trace) {
      const v = p[this.key];
      if (v < vMin) vMin = v;
      if (v > vMax) vMax = v;
    }
    if (vMax === vMin) vMax = vMin + 1;

    const X = (t) => pad.l + (t / tMax) * (w - pad.l - pad.r);
    const Y = (v) => pad.t + (1 - (v - vMin) / (vMax - vMin)) * (h - pad.t - pad.b);

    ctx.strokeStyle = '#3a3e45';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, h - pad.b);
    ctx.lineTo(w - pad.r, h - pad.b);
    ctx.stroke();

    ctx.fillStyle = '#9aa0a8';
    ctx.font = '11px monospace';
    ctx.fillText(`${this.label} [${this.unit}]`, pad.l, 14);
    ctx.fillText(vMax.toFixed(0), 4, pad.t + 4);
    ctx.fillText(vMin.toFixed(0), 4, h - pad.b);
    ctx.fillText(`${tMax.toFixed(0)} s`, w - pad.r - 30, h - 6);

    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    trace.forEach((p, i) => {
      const x = X(p.t);
      const y = Y(p[this.key]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    if (this.time !== null) {
      const x = X(this.time);
      ctx.strokeStyle = '#e6e6e6';
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, h - pad.b);
      ctx.stroke();
    }
  }
}
