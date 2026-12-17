// 全画面表示と、画面を暗くしない設定（ツールのページで使う）。
//   notesScreen.fullscreen(el) … el を全画面にする（全画面のときに呼ぶと元に戻す）。
//     Fullscreen API が使えない端末（iPhone の Safari など）では、el を画面いっぱいに広げて代わりにする。
//     全画面のあいだは el に class="is-fs" がつき、右上に閉じるボタンが出て、画面が暗くならない。
//     切り替わるたびに el で "fschange" イベントが起きる（detail が true なら全画面）。
//   notesScreen.keepAwake(on) … on が true のあいだ画面を暗くしない（対応している端末だけ）。
(function () {
  "use strict";

  // ---- 画面を暗くしない（Screen Wake Lock）
  let lock = null, want = false;
  async function getLock() {
    if (!want || lock || !("wakeLock" in navigator) || document.hidden) return;
    try {
      lock = await navigator.wakeLock.request("screen");
      lock.addEventListener("release", () => { lock = null; });
    } catch (e) { lock = null; /* 電池の節約中などで断られたときは何もしない */ }
  }
  function keepAwake(on) {
    want = !!on;
    if (want) getLock();
    else if (lock) { lock.release().catch(() => {}); lock = null; }
  }
  // ほかのアプリから戻ったときに取り直す（画面が隠れると自動で外れるため）
  document.addEventListener("visibilitychange", () => { if (!document.hidden) getLock(); });

  // ---- 全画面
  let cur = null, closeBtn = null, hideT = 0;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const canReal = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);

  // 本当の全画面を頼み、なれたかどうかを返す（古い Safari は Promise を返さないので、イベントで確かめる）
  function requestReal(el) {
    return new Promise((ok) => {
      let t = 0;
      const done = () => {
        document.removeEventListener("fullscreenchange", done);
        document.removeEventListener("webkitfullscreenchange", done);
        clearTimeout(t); ok(fsEl() === el);
      };
      document.addEventListener("fullscreenchange", done);
      document.addEventListener("webkitfullscreenchange", done);
      t = setTimeout(done, 1500);
      try {
        const p = el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen();
        if (p && p.catch) p.catch(done);
      } catch (e) { done(); }
    });
  }

  function showClose() {
    if (!closeBtn) return;
    closeBtn.classList.remove("hide");
    clearTimeout(hideT);
    hideT = setTimeout(() => { if (closeBtn) closeBtn.classList.add("hide"); }, 3000);
  }
  function enter(el, pseudo) {
    cur = el;
    el.classList.add("is-fs");
    if (pseudo) { el.classList.add("fs-pseudo"); document.documentElement.classList.add("fs-lock"); }
    closeBtn = document.createElement("button");
    closeBtn.type = "button"; closeBtn.className = "fs-close"; closeBtn.setAttribute("aria-label", "全画面を終える");
    closeBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    closeBtn.addEventListener("click", (e) => { e.stopPropagation(); exit(); });
    closeBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    el.appendChild(closeBtn);
    el.addEventListener("pointerdown", showClose);
    el.addEventListener("mousemove", showClose);
    showClose(); keepAwake(true);
    el.dispatchEvent(new CustomEvent("fschange", { detail: true }));
  }
  function cleanup() {
    const el = cur;
    if (!el) return;
    cur = null;
    el.classList.remove("is-fs", "fs-pseudo");
    document.documentElement.classList.remove("fs-lock");
    el.removeEventListener("pointerdown", showClose);
    el.removeEventListener("mousemove", showClose);
    if (closeBtn) closeBtn.remove();
    closeBtn = null; clearTimeout(hideT);
    keepAwake(false);
    el.dispatchEvent(new CustomEvent("fschange", { detail: false }));
  }
  function exit() {
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; } // 片づけは fullscreenchange で行う
    cleanup();
  }
  const onReal = () => { if (cur && !fsEl()) cleanup(); };
  document.addEventListener("fullscreenchange", onReal);
  document.addEventListener("webkitfullscreenchange", onReal);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && cur && !fsEl()) cleanup(); });

  async function fullscreen(el) {
    if (cur) return exit();
    if (canReal() && await requestReal(el)) return enter(el, false);
    enter(el, true);
  }

  window.notesScreen = { fullscreen, keepAwake };
})();
