// Мини-библиотека графиков на canvas (без внешних зависимостей, работает офлайн).
window.Charts = (function () {
  const C = { ink: "#16201C", ink2: "#4A5852", muted: "#7C8A84", line: "#E3E8E5", accent: "#0E9F6E", accent2: "#0B7F58", soft: "#A7E3C9", danger: "#DC2626", palette: ["#0E9F6E", "#16201C", "#7FCFAE", "#B7C4BE", "#D97706"] };
  const font = (w, s) => `${w} ${s}px Manrope, system-ui, sans-serif`;
  function setup(canvas) {
    const dpr = window.devicePixelRatio || 1, r = canvas.getBoundingClientRect();
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    const ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
    return { ctx, w: r.width, h: r.height };
  }
  function animate(draw, ms = 700) {
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / ms); draw(1 - Math.pow(1 - p, 3)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // Горизонтальные столбцы: [{label, value}], format(v)
  function hbar(canvas, data, { format = v => v, max } = {}) {
    const { ctx, w, h } = setup(canvas);
    const m = max || Math.max(...data.map(d => d.value)) * 1.1;
    const pad = 12, rowH = (h - pad * 2) / data.length, labelW = Math.min(260, w * .42);
    animate(p => {
      ctx.clearRect(0, 0, w, h);
      data.forEach((d, i) => {
        const y = pad + i * rowH, bh = Math.min(28, rowH * .55), by = y + (rowH - bh) / 2;
        ctx.fillStyle = C.ink2; ctx.font = font(600, 13); ctx.textBaseline = "middle";
        wrap(ctx, d.label, 0, y + rowH / 2, labelW - 12);
        const bw = Math.max(2, (w - labelW - 70) * d.value / m * p);
        ctx.fillStyle = "#EEF3F0"; round(ctx, labelW, by, w - labelW - 70, bh, 6); ctx.fill();
        ctx.fillStyle = d.color || C.palette[i % C.palette.length]; round(ctx, labelW, by, bw, bh, 6); ctx.fill();
        ctx.fillStyle = C.ink; ctx.font = font(800, 14);
        ctx.fillText(format(d.value * p), labelW + bw + 8, by + bh / 2);
      });
    });
  }

  // Вертикальные столбцы: labels[], series [{name, values[], color}]
  function bars(canvas, labels, series, { format = v => v, stacked = false } = {}) {
    const { ctx, w, h } = setup(canvas);
    const L = 56, R = 12, T = 16, B = 34, cw = w - L - R, ch = h - T - B;
    const max = niceMax(Math.max(...labels.map((_, i) => stacked ? series.reduce((s, se) => s + Math.max(0, se.values[i]), 0) : Math.max(...series.map(se => se.values[i])))));
    animate(p => {
      ctx.clearRect(0, 0, w, h); grid(ctx, L, T, cw, ch, max, format);
      const gw = cw / labels.length, bw = stacked ? gw * .55 : gw * .7 / series.length;
      labels.forEach((lab, i) => {
        let acc = 0;
        series.forEach((se, j) => {
          const v = se.values[i] * p, bh = ch * v / max;
          const x = L + i * gw + (stacked ? (gw - bw) / 2 : gw * .15 + j * bw);
          const y = T + ch - bh - (stacked ? ch * acc / max : 0);
          ctx.fillStyle = se.color || C.palette[j]; round(ctx, x, y, bw - 2, bh, 4); ctx.fill();
          if (stacked) acc += v;
        });
        ctx.fillStyle = C.muted; ctx.font = font(600, 12); ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText(lab, L + i * gw + gw / 2, T + ch + 10); ctx.textAlign = "left";
      });
    });
  }

  // Линия/площадь: labels[], values[] (могут быть отрицательными)
  function line(canvas, labels, values, { format = v => v, zeroLine = true, color = C.accent } = {}) {
    const { ctx, w, h } = setup(canvas);
    const L = 74, R = 16, T = 16, B = 34, cw = w - L - R, ch = h - T - B;
    let mx = Math.max(0, ...values), mn = Math.min(0, ...values);
    const span = niceMax(mx - mn || 1); mx = mn + span;
    const X = i => L + cw * i / (values.length - 1), Y = v => T + ch * (mx - v) / span;
    animate(p => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = C.line; ctx.fillStyle = C.muted; ctx.font = font(600, 11); ctx.lineWidth = 1;
      for (let k = 0; k <= 4; k++) { const v = mn + span * k / 4, y = Y(v); ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + cw, y); ctx.stroke(); ctx.textBaseline = "middle"; ctx.fillText(format(v), 4, y); }
      if (zeroLine) { ctx.strokeStyle = C.ink2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(L + cw, Y(0)); ctx.stroke(); ctx.setLineDash([]); }
      const n = Math.max(2, Math.ceil(values.length * p));
      const grad = ctx.createLinearGradient(0, T, 0, T + ch); grad.addColorStop(0, "rgba(14,159,110,.25)"); grad.addColorStop(1, "rgba(14,159,110,0)");
      ctx.beginPath(); ctx.moveTo(X(0), Y(0));
      for (let i = 0; i < n; i++) ctx.lineTo(X(i), Y(values[i]));
      ctx.lineTo(X(n - 1), Y(0)); ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(X(i), Y(values[i])) : ctx.moveTo(X(i), Y(values[i]));
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
      for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(X(i), Y(values[i]), 4, 0, 7); ctx.fillStyle = values[i] >= 0 ? C.accent : C.danger; ctx.fill(); }
      ctx.fillStyle = C.muted; ctx.font = font(600, 11); ctx.textAlign = "center"; ctx.textBaseline = "top";
      labels.forEach((lab, i) => ctx.fillText(lab, X(i), T + ch + 10)); ctx.textAlign = "left";
    });
  }

  // Кольцевая диаграмма: [{label, value}]
  function donut(canvas, data, { format = v => v } = {}) {
    const { ctx, w, h } = setup(canvas);
    const r = Math.min(w, h) / 2 - 10, cx = w / 2, cy = h / 2, total = data.reduce((s, d) => s + d.value, 0);
    animate(p => {
      ctx.clearRect(0, 0, w, h); let a = -Math.PI / 2;
      data.forEach((d, i) => { const da = 2 * Math.PI * d.value / total * p; ctx.beginPath(); ctx.arc(cx, cy, r, a, a + da); ctx.arc(cx, cy, r * .62, a + da, a, true); ctx.closePath(); ctx.fillStyle = C.palette[i % C.palette.length]; ctx.fill(); a += da; });
      ctx.fillStyle = C.ink; ctx.font = font(800, 22); ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(format(data[0].value), cx, cy - 8); ctx.font = font(600, 11); ctx.fillStyle = C.muted; ctx.fillText("ИП", cx, cy + 14); ctx.textAlign = "left";
    });
  }

  function grid(ctx, L, T, cw, ch, max, format) {
    ctx.strokeStyle = C.line; ctx.fillStyle = C.muted; ctx.font = font(600, 11); ctx.lineWidth = 1; ctx.textBaseline = "middle";
    for (let k = 0; k <= 4; k++) { const y = T + ch - ch * k / 4; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + cw, y); ctx.stroke(); ctx.fillText(format(max * k / 4), 4, y); }
  }
  function niceMax(v) { const e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
  function round(ctx, x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function wrap(ctx, text, x, y, maxW) {
    const words = text.split(" "), lines = []; let cur = "";
    words.forEach(wd => { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; });
    lines.push(cur); const lh = 15; lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
  }
  return { hbar, bars, line, donut, colors: C };
})();
