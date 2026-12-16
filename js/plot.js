// フーリエ級数の部分和を、元の関数と重ねて描く。
//   fourierPlot(要素, { f, a0, a, b, period, from, to, max, start, yRange })
//   f(x)   … 1周期ぶんの元の関数（x は [from, from+period) で呼ばれる）。null なら部分和だけを描く
//   a0     … 定数項 a0（級数は a0/2 から始まる）
//   a(n), b(n) … フーリエ係数
//   xmin, xmax, xTicks [{v, label}] … 横軸の範囲と目盛り（省くと −3π〜3π を π 単位で）
//   yRange [下, 上], yTicks [{v, label}] … 縦軸
// 項数はスライダーで変えられる。
(function () {
  "use strict";
  const PI = Math.PI;

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  window.fourierPlot = function (el, o) {
    const period = o.period ?? 2 * PI, from = o.from ?? -PI;
    const xmin = o.xmin ?? -3 * PI, xmax = o.xmax ?? 3 * PI;
    const max = o.max ?? 50;
    let N = o.start ?? 5;

    el.innerHTML = `<div class="key">${o.f ? `<span><i style="background:var(--plot-f)"></i>f(x)</span>` : ""}` +
      `<span><i style="background:var(--plot-s)"></i>部分和</span></div><canvas></canvas>` +
      `<div class="ctl"><span>項数</span><input type="range" min="1" max="${max}" value="${N}" aria-label="部分和の項数"><b></b></div>`;
    const cv = el.querySelector("canvas"), rng = el.querySelector("input"), out = el.querySelector("b");

    // 周期的に拡張した f
    const fx = (x) => { const t = ((x - from) % period + period) % period; return o.f(from + t); };
    const S = (x) => {
      let s = o.a0 / 2;
      for (let n = 1; n <= N; n++) {
        const w = 2 * PI * n / period;
        s += (o.a ? o.a(n) * Math.cos(w * x) : 0) + (o.b ? o.b(n) * Math.sin(w * x) : 0);
      }
      return s;
    };

    function draw() {
      out.textContent = `N = ${N}`;
      const dpr = window.devicePixelRatio || 1;
      const W = cv.clientWidth, H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      const c = cv.getContext("2d");
      c.scale(dpr, dpr);
      const [ymin, ymax] = o.yRange;
      const px = (x) => 28 + (x - xmin) / (xmax - xmin) * (W - 36);
      const py = (y) => 8 + (ymax - y) / (ymax - ymin) * (H - 30);

      // 軸と目盛り（π 単位）
      c.strokeStyle = css("--line"); c.lineWidth = 1;
      c.fillStyle = css("--mut"); c.font = `12px ${css("--f-num") || "sans-serif"}`; c.textAlign = "center";
      const xt = o.xTicks ?? Array.from({ length: Math.floor(xmax / PI) - Math.ceil(xmin / PI) + 1 }, (_, i) => {
        const k = Math.ceil(xmin / PI) + i;
        return { v: k * PI, label: k === 0 ? "0" : k === 1 ? "π" : k === -1 ? "−π" : `${k < 0 ? "−" : ""}${Math.abs(k)}π` };
      });
      for (const t of xt) {
        const X = px(t.v);
        c.beginPath(); c.moveTo(X, 8); c.lineTo(X, H - 22); c.stroke();
        c.fillText(t.label, X, H - 6);
      }
      c.strokeStyle = css("--line-strong");
      c.beginPath(); c.moveTo(px(xmin), py(0)); c.lineTo(px(xmax), py(0)); c.stroke();
      c.textAlign = "right";
      for (const y of o.yTicks ?? []) { c.fillText(y.label, 24, py(y.v) + 4); }

      // 元の関数（不連続点で線をつながない）
      const steps = Math.max(400, W * 2);
      const line = (g, color, width, breakJumps) => {
        c.strokeStyle = color; c.lineWidth = width; c.beginPath();
        let prev = null;
        for (let i = 0; i <= steps; i++) {
          const x = xmin + (xmax - xmin) * i / steps, y = g(x);
          if (prev !== null && breakJumps && Math.abs(y - prev) > (ymax - ymin) * .25) c.moveTo(px(x), py(y));
          else if (i === 0) c.moveTo(px(x), py(y)); else c.lineTo(px(x), py(y));
          prev = y;
        }
        c.stroke();
      };
      if (o.f) line(fx, css("--plot-f"), 2, true);
      line(S, css("--plot-s"), 1.6, false);
    }
    rng.addEventListener("input", () => { N = +rng.value; draw(); });
    new ResizeObserver(draw).observe(cv);
    document.addEventListener("themechange", draw);
  };

  // ふつうの関数のグラフ（複数の曲線を重ねる）。
  //   curvePlot(要素, { curves: [{ f, label, color }], xmin, xmax, yRange, xTicks, yTicks, xLabel })
  //   color は CSS 変数の名前（"--plot-s" など）か色
  window.curvePlot = function (el, o) {
    const col = (c) => c.startsWith("--") ? css(c) : c;
    el.innerHTML = `<div class="key">${o.curves.map((c) => `<span><i style="background:${c.color.startsWith("--") ? `var(${c.color})` : c.color}"></i>${c.label}</span>`).join("")}</div><canvas></canvas>`;
    const cv = el.querySelector("canvas");
    function draw() {
      const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      const c = cv.getContext("2d"); c.scale(dpr, dpr);
      const [ymin, ymax] = o.yRange;
      const px = (x) => 34 + (x - o.xmin) / (o.xmax - o.xmin) * (W - 44);
      const py = (y) => 8 + (ymax - y) / (ymax - ymin) * (H - 30);
      c.strokeStyle = css("--line"); c.lineWidth = 1; c.fillStyle = css("--mut");
      c.font = `12px ${css("--f-num") || "sans-serif"}`;
      c.textAlign = "center";
      for (const t of o.xTicks ?? []) { c.beginPath(); c.moveTo(px(t.v), 8); c.lineTo(px(t.v), H - 22); c.stroke(); c.fillText(t.label, px(t.v), H - 6); }
      c.textAlign = "right";
      for (const t of o.yTicks ?? []) { c.beginPath(); c.moveTo(px(o.xmin), py(t.v)); c.lineTo(px(o.xmax), py(t.v)); c.stroke(); c.fillText(t.label, 30, py(t.v) + 4); }
      c.strokeStyle = css("--line-strong");
      c.beginPath(); c.moveTo(px(o.xmin), py(0)); c.lineTo(px(o.xmax), py(0)); c.stroke();
      if (o.xLabel) { c.textAlign = "right"; c.fillText(o.xLabel, W - 4, py(0) - 6); }
      const steps = Math.max(300, W * 2);
      for (const cu of o.curves) {
        c.strokeStyle = col(cu.color); c.lineWidth = cu.width ?? 2; c.setLineDash(cu.dash ?? []); c.beginPath();
        for (let i = 0; i <= steps; i++) {
          const x = o.xmin + (o.xmax - o.xmin) * i / steps, y = cu.f(x);
          i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y));
        }
        c.stroke(); c.setLineDash([]);
      }
    }
    new ResizeObserver(draw).observe(cv);
    document.addEventListener("themechange", draw);
  };
})();
