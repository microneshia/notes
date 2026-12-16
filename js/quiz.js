// 選択式の問題集。ページの <script type="application/json" id="qdata"> の問題を表示して採点する。
//   データ: [{ q: 問題文, o: [選択肢], a: [正解の番号], e: 解説 }]
//   <div id="quiz" data-multi="1"> なら「すべて選べ」形式（チェックボックス）
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    const root = document.getElementById("quiz");
    const data = JSON.parse(document.getElementById("qdata").textContent);
    const multi = root.dataset.multi === "1";
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const same = (x, y) => x.length === y.length && x.every((v) => y.includes(v));

    root.innerHTML = `
      <div class="qbar"><span id="qprog"></span><div class="qmeter"><i id="qfill"></i></div></div>
      <ol class="qlist">${data.map((d, i) => `
        <li class="qitem" id="q${i}">
          <p class="qtext">${esc(d.q)}</p>
          <div class="qopts">${d.o.map((o, j) => `
            <label class="qopt"><input type="${multi ? "checkbox" : "radio"}" name="q${i}" value="${j}"><span>${esc(o)}</span></label>`).join("")}
          </div>
          <div class="qfb" hidden></div>
        </li>`).join("")}
      </ol>
      <div class="qfoot"><button class="btn primary" type="button" id="qgrade">採点する</button>
        <button class="btn" type="button" id="qretry" hidden>解き直す</button>
        <label class="check" id="qonlyWrap" hidden><input type="checkbox" id="qonly"> 間違えた問題だけ表示</label></div>
      <div class="qscore panel" id="qscore" hidden></div>`;

    const picked = (i) => [...root.querySelectorAll(`[name=q${i}]:checked`)].map((x) => +x.value);
    const progress = () => {
      const n = data.filter((_, i) => picked(i).length).length;
      document.getElementById("qprog").textContent = `${n} / ${data.length} 問に解答`;
      document.getElementById("qfill").style.width = (100 * n / data.length) + "%";
    };
    root.addEventListener("change", (e) => { if (e.target.name && e.target.name.startsWith("q")) progress(); });
    progress();

    document.getElementById("qgrade").addEventListener("click", () => {
      let ok = 0;
      data.forEach((d, i) => {
        const p = picked(i), right = same(p, d.a), li = document.getElementById("q" + i);
        if (right) ok++;
        li.classList.toggle("ok", right); li.classList.toggle("ng", !right);
        li.querySelectorAll(".qopt").forEach((l, j) => {
          l.classList.toggle("is-ans", d.a.includes(j));
          l.classList.toggle("is-miss", p.includes(j) && !d.a.includes(j));
          l.querySelector("input").disabled = true;
        });
        const fb = li.querySelector(".qfb");
        fb.hidden = false;
        fb.innerHTML = `<b>${right ? "正解" : p.length ? "不正解" : "未解答"}</b>　正解：${d.a.map((j) => esc(d.o[j])).join("、")}<p>${esc(d.e)}</p>`;
      });
      const sc = document.getElementById("qscore");
      sc.hidden = false;
      sc.innerHTML = `<span class="stat">${Math.round(100 * ok / data.length)}</span> 点（${ok} / ${data.length} 問正解）`;
      document.getElementById("qgrade").hidden = true;
      document.getElementById("qretry").hidden = false;
      document.getElementById("qonlyWrap").hidden = false;
      sc.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    document.getElementById("qonly").addEventListener("change", (e) => {
      root.querySelectorAll(".qitem.ok").forEach((li) => (li.hidden = e.target.checked));
    });
    document.getElementById("qretry").addEventListener("click", () => {
      root.querySelectorAll(".qitem").forEach((li) => {
        li.hidden = false; li.classList.remove("ok", "ng");
        li.querySelector(".qfb").hidden = true;
        li.querySelectorAll(".qopt").forEach((l) => { l.classList.remove("is-ans", "is-miss"); const x = l.querySelector("input"); x.disabled = false; x.checked = false; });
      });
      document.getElementById("qonly").checked = false;
      document.getElementById("qscore").hidden = true;
      document.getElementById("qgrade").hidden = false;
      document.getElementById("qretry").hidden = true;
      document.getElementById("qonlyWrap").hidden = true;
      progress();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
})();
