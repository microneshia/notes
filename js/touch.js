// ツールのページ（.tool-app）で、スマホの長押しで出るメニュー（画像の保存、リンクを開くなど）を出さない。
// 文字の選択とダブルタップの拡大は css/site.css の .tool-app で止めている。
// パソコンの右クリックはそのまま使えるように、指やペンで触れたときだけ止める。
// 入力欄とコード（pre・code）は、長押しで貼り付けやコピーができるように残す。
(function () {
  "use strict";
  var touch = false;
  document.addEventListener("pointerdown", function (e) {
    touch = e.pointerType === "touch" || e.pointerType === "pen";
  }, true);
  document.addEventListener("contextmenu", function (e) {
    if (!touch) return;
    var t = e.target;
    if (!(t instanceof Element) || !t.closest(".tool-app")) return;
    if (t.closest("input, textarea, select, [contenteditable], pre, code")) return;
    e.preventDefault();
  });
})();
