// トップページ：解説とツールの一覧。科目で絞り込み、キーワードで探す
(function () {
  "use strict";
  const C = window.CATALOG;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const params = new URLSearchParams(location.search);
  let subject = C.subjects.includes(params.get("s")) ? params.get("s") : "";
  let q = "";

  const norm = (s) => s.normalize("NFKC").toLowerCase();
  const hit = (item) => !q || norm([item.title, item.summary, item.subject || item.kind, ...(item.tags || [])].join(" ")).includes(q);
  const link = (item, inner) => `<a href="${esc(encodeURI(item.path))}">${inner}</a>`;

  function chips() {
    const count = (s) => C.notes.filter((a) => a.subject === s && hit(a)).length;
    const all = C.notes.filter(hit).length;
    $("#subj").innerHTML = [["", "すべて", all], ...C.subjects.map((s) => [s, s, count(s)])]
      .map(([v, l, n]) => `<button type="button" class="chip" data-s="${esc(v)}" aria-pressed="${v === subject}">${esc(l)}<span class="n">${n}</span></button>`)
      .join("");
  }

  function render() {
    chips();
    const notes = C.notes.filter((a) => (!subject || a.subject === subject) && hit(a));
    $("#nCount").textContent = `${notes.length} 本`;
    $("#notesList").innerHTML = notes.length ? C.subjects.filter((s) => notes.some((a) => a.subject === s)).map((s) =>
      `<h3 class="group-h">${esc(s)}</h3><ul class="list">` +
      notes.filter((a) => a.subject === s).map((a) =>
        `<li>${link(a, `<span class="t">${esc(a.title)}</span><span class="d">${esc(a.summary)}</span>`)}</li>`).join("") +
      `</ul>`).join("") : `<p class="empty">見つかりませんでした。</p>`;

    const made = C.made.filter(hit);
    $("#mCount").textContent = `${made.length} 個`;
    $("#madeList").innerHTML = made.length ? C.kinds.filter((k) => made.some((m) => m.kind === k)).map((k) =>
      `<h3 class="group-h">${esc(k)}</h3><div class="grid">` +
      made.filter((m) => m.kind === k).map((m) =>
        `<a class="card" href="${esc(encodeURI(m.path))}"><span class="t">${esc(m.title)}</span><span class="d">${esc(m.summary)}</span></a>`).join("") +
      `</div>`).join("") : `<p class="empty">見つかりませんでした。</p>`;
  }

  $("#subj").addEventListener("click", (e) => {
    const b = e.target.closest("[data-s]");
    if (!b) return;
    subject = b.dataset.s;
    const u = new URL(location.href);
    subject ? u.searchParams.set("s", subject) : u.searchParams.delete("s");
    history.replaceState(null, "", u);
    render();
  });
  $("#q").addEventListener("input", (e) => { q = norm(e.target.value.trim()); render(); });
  render();
})();
