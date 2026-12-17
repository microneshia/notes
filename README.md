# notes

授業の演習の解き方と、自作のツールを置いているサイトです。GitHub Pages で公開しています。
どのページも 1 つの HTML ファイルで完結しているので、ビルドなしでそのまま編集できます。

## フォルダの中身

| 場所 | 中身 |
|---|---|
| `index.html` | トップページ。一覧は `js/catalog.js` から作られる |
| `explanation/` | 解説のページ |
| `contents/` | ツールのページ |
| `share/` | 共有用のページ。トップページの一覧には載せない |
| `css/site.css` | 全ページ共通の見た目（ライト／ダーク両方の色もここ） |
| `js/catalog.js` | トップページに出す解説とツールの一覧 |
| `js/theme.js` | ライト／ダークの切り替え |
| `js/index.js` | トップページの絞り込みと検索 |
| `js/touch.js` | ツールのページで、スマホの長押しでメニューが出ないようにする |
| `js/screen.js` | 全画面表示（iPhone では画面いっぱいに広げて代わりにする）と、画面を暗くしない設定 |
| `js/plot.js`・`js/quiz.js` | グラフを描くページと、予想問題のページで使う部品 |
| `icons/` | タブやホーム画面に出るアイコン（「n.」） |
| `explanation/_template.html`・`contents/_template.html` | 新しいページを作るときの見本 |

## ページを足す

### 解説

1. `explanation/_template.html` をコピーして、名前を変えます（例：`AM1_14.html`）。
2. 中の `<title>`、`<meta name="description">`、パンくずの科目名（2 か所）、`<h1>`、本文を書き換えます。`<meta name="robots" content="noindex">` の行は消します。
3. `js/catalog.js` の `notes: [` の中に 1 行足します。同じ科目の行の後ろに足すと、一覧でもその順に並びます。

```js
    { path: "explanation/AM1_14.html", subject: "応用数学Ⅰ", title: "タイトル", summary: "一言の説明。", tags: ["フーリエ変換"] },
```

4. 前後の解説へのリンク（ページの最後の「前」「次」）がいるときは、テンプレートの `<nav class="pager">` を書き換えます。前の解説の「次」にも新しいページへのリンクを足します。いらなければ `nav` ごと消します。

新しい科目のときは、`js/catalog.js` の `subjects` にも科目名を足します。

### ツール

1. `contents/_template.html` をコピーして、名前を変えます（例：`timer.html`）。
2. `<title>`、`<meta name="description">`、パンくずの種類、`<h1>`、中身を書き換えます。`<meta name="robots" content="noindex">` の行は消します。
3. `js/catalog.js` の `made: [` の中に 1 行足します。

```js
    { path: "contents/timer.html", kind: "画面", title: "タイマー", summary: "一言の説明。" },
```

新しい種類のときは、`kinds` にも足します。

ツールのページ（`class="tool tool-app"` の中）は、スマホで長押しやダブルタップをしても、文字の選択・メニュー・拡大が起きないようになっています。文字を入れる欄、`pre`・`code`、読み物の部分（`class="article"`）は選択やコピーができます。ほかに選択できるようにしたい部分（作った文章など）には `class="selectable"` をつけます。テンプレートには `js/touch.js` の読み込みが入っているので、消さずに残してください。

全画面にしたい部分があるときは、`<script src="../js/screen.js"></script>` を読み込み、ボタンで `notesScreen.fullscreen(要素)` を呼びます。iPhone のように本当の全画面にできない端末では画面いっぱいに広げ、右上に閉じるボタンを出します。全画面のあいだ要素には `class="is-fs"` がつくので、見た目の切り替えはこれで書きます。画面を暗くしたくないときは `notesScreen.keepAwake(true)` を使います。

### 共有ページ

`share/` に置いたページは、一覧に載せずにリンクを知っている人にだけ渡す用です。`js/catalog.js` には足しません。

## 書くときの決まり

- 文章は「です・ます」で、感嘆符や絵文字は使いません。
- 数式は MathJax で表示します。文中は `\( \)`、1 行に出すときは `\[ \]` で囲みます。数式の中の `<` と `>` は、HTML のタグと読まれないように `\lt`・`\gt` と書きます。
- 色は `css/site.css` の変数（`var(--fg)`、`var(--line)` など）を使うと、ダークモードでも読める色になります。
- ファイル名に空白を入れると、リンクで `%20` に置き換わって読みにくくなるので避けます。
- 外部のサービスに送るのは、ページの動作に必要なものだけにします。

## 公開

`main` ブランチの中身がそのまま GitHub Pages で公開されます。ファイルを変更してから 1〜2 分で反映されます。
名前が `_` で始まるファイル（テンプレート）は GitHub Pages では公開されません。
