// ライト／ダーク テーマ（<head> で読み込み、描画前に適用してちらつきを防ぐ）
(function () {
  "use strict";
  var KEY = "notes-theme";
  var root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function preferred() {
    var s = saved();
    if (s === "light" || s === "dark") return s;
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function apply(t) {
    root.dataset.theme = t;
    document.dispatchEvent(new CustomEvent("themechange"));
  }
  apply(preferred());
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", function () { if (!saved()) apply(preferred()); });
  }
  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("themeBtn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(KEY, next); } catch (e) { /* 保存できなくても切り替える */ }
      apply(next);
    });
  });
})();
