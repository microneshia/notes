// ツールのページ（.tool-app）で、スマホの長押しで出るメニュー（画像の保存、リンクを開くなど）を出さない。
// 文字の選択とダブルタップの拡大は css/site.css の .tool-app で止めている。
// パソコンの右クリックはそのまま使えるように、指やペンで触れたときだけ止める。
// 文字を入れる欄、コード（pre・code）、読み物の部分（.article）、class="selectable" の部分は、
// 長押しで貼り付けやコピーができるように残す。
(function () {
  "use strict";
  var KEEP = "textarea, select, [contenteditable], pre, code, .article, .selectable, " +
    "input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=file]):not([type=color])";
  var touch = false;
  document.addEventListener("pointerdown", function (e) {
    touch = e.pointerType === "touch" || e.pointerType === "pen";
  }, true);
  document.addEventListener("contextmenu", function (e) {
    if (!touch) return;
    var t = e.target;
    if (!(t instanceof Element) || !t.closest(".tool-app")) return;
    if (t.closest(KEEP)) return;
    e.preventDefault();
  });
})();
