<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Fluxerのデスクトップアプリとブラウザーで使えるプラグイン集です。大きなGIFピッカー、メディアビューアー、翻訳、チャットの要約、すべてのサーバーの絵文字とスタンプ、サーバー用ツール、楽しいGIFがそろっています。メッセージ欄の横にある金色のaGボタンでメニューが開きます。

無料のオープンソースです。ダウンロードファイルはこのリポジトリのコードからGitHubがビルドしており、自分で確認できます（[自分で確認する](#check)を参照）。

**自分でオンにするまで、すべてオフです。** Fluxerが作成・公認したものではありません。

## 言語

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15言語：メニュー、プラグインストア、設定ページ。プラグイン自体の画面は今のところ英語です。英語以外はAIで翻訳したため、少し硬い表現があるかもしれません。修正は歓迎です（Issueを開いてください）。

## 特別感謝

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## プレビュー

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="プラグインストア"></a><br><b>プラグインストア</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="プラグイン"></a><br><b>プラグイン</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="最初の手順"></a><br><b>最初の手順</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="設定"></a><br><b>設定</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="ホーム"></a><br><b>ホーム</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="インターネットの接続先"></a><br><b>インターネットの接続先</b></td></tr>
</table>

<a id="install"></a>

## インストール

**Windows版のFluxerデスクトップアプリ**と、パソコンの**Chrome、Edge、Brave、Opera、Vivaldi**（Chromium 120以降）で動きます。ダウンロードは両方で同じです。Firefoxとスマホアプリでは動かず、MacやLinuxのデスクトップアプリでは試していません。

[最新リリース](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest)から **`aGolden-for-Fluxer-….zip`** をダウンロードし、残しておくフォルダーに展開します。

### Fluxerデスクトップアプリ（Windows）

1. Fluxerを終了します：時計の横のアイコンを右クリックして終了を選びます。
2. そのフォルダーの `Install in Fluxer.cmd` をダブルクリックします。インターネットから来たファイルなので、Windowsが先に確認することがあります。中身はただのテキストなので、実行する前に読めます。
3. Fluxerを開くか再読み込みし、メッセージ欄の横にある金色のaGボタンを押します。**最初の手順**で欲しいものを選べます。

Fluxerが更新されるとプラグインは外れます。`Open Fluxer with plugins.cmd` を使うと、入れ直してからFluxerを開きます。ショートカットを作り、それでFluxerを起動してください。場所はユーザーフォルダーの `aGolden\aGoldenForFluxer` です。または、aGメニューの **設定** で **Fluxerの更新後にプラグインを入れ直す** をオンにしてください。`Install in Fluxer.cmd` でも一度だけ尋ねます。

Fluxer自身のファイルはそのままです。プラグインが入っている間、`app.asar` の名前だけが変わります。

### デスクトップアプリに手作業で入れる（.cmdファイルを使わない、Windows）

1. Fluxerを終了します：時計の横のアイコンを右クリックして終了を選びます。
2. ユーザーフォルダーに `aGolden\aGoldenForFluxer` フォルダーを作り、展開したフォルダーの中身をすべてコピーします。
3. エクスプローラーのアドレスバーに `%LOCALAPPDATA%\fluxer_desktop\current\resources` を貼り付けて開き、ダウンロードの `desktop` フォルダーにある `app` フォルダーをそこへコピーします。すでに `app` フォルダーがある場合は、別のアドオンが使っているので中止してください。
4. 同じフォルダーで、ファイル `app.asar` の名前を `_app.asar` に、フォルダー `app.asar.unpacked` の名前を `_app.asar.unpacked` に変えます。
5. Fluxerを開くか再読み込みし、メッセージ欄の横にある金色のaGボタンを押します。**最初の手順**で欲しいものを選べます。

Fluxerが更新されたら、Fluxerを終了して手順3と4をもう一度行います。手作業で外すには：Fluxerを終了し、その `app` フォルダーを消して、`_app.asar` と `_app.asar.unpacked` を元の名前に戻します。

### ブラウザー

1. `chrome://extensions`（Edgeは `edge://extensions`）を開き、**デベロッパー モード**をオンにします。
2. **パッケージ化されていない拡張機能を読み込む**を押し、`manifest.json` が入っているフォルダーを選びます。
3. Fluxerを開くか再読み込みし、メッセージ欄の横にある金色のaGボタンを押します。**最初の手順**で欲しいものを選べます。

fluxer.comで動きます。自分のFluxerサーバーの場合：拡張機能のアイコンを右クリック → オプション → **自分のサーバーを追加**。先にブラウザーが確認します。

更新するには：新しいバージョンで同じことをします（ブラウザーでは、同じフォルダーに展開し、拡張機能のページで ⟳ を押します）。設定は残ります。

## プラグイン

メニュー内のストアに26個のプラグインがあります。ダウンロードに含まれているので追加にインターネットは不要で、どれもオプションはオフの状態で始まります。

### 画像とGIF

- **GIF Picker:** より大きなGIFピッカー。
  - Fluxer自身のGIF、GIPHY、Klipy、Imgur、Redditをサイトごとに1列で表示（GIPHY、Klipy、Imgurは自分の無料キーが必要）
  - フォルダー付きのお気に入りを好きなだけ。バックアップと復元も可能
  - 最近送ったもの、サイズ調整、コンテンツの安全レベル
  - 欲しいGIFを言葉で説明（Claude、自分のキーを使用）
- **Media Viewer:** チャンネルやサーバーのすべての画像、GIF、動画、ファイルを一覧表示。
  - 種類、人、言葉で絞り込み。古い順または新しい順
  - 動画の操作とキー。アバターとバナーを原寸で表示
  - 画像を言葉で説明して検索（Claude、自分のキーを使用）
- **Reverse:** GIFを逆再生、または往復再生。
- **PetPet:** アバターや画像を手でなでるGIF。
- **TomaTomato:** アバターや画像にトマトが飛んできます。
- **Bonk:** 木づちがアバターや画像をたたきます。
- **Slap:** アバターや画像に、巨大な手の甲ビンタをお見舞いします。
- **Jail:** アバターや画像の前に鉄格子が下りてきます。
- **Party:** アバターや画像が紙吹雪とともに色を変えながら跳ねます。
- **Speech Bubble:** 吹き出しミーム：画像から切り抜いた透明な吹き出し。
- **Triggered:** アバターや画像が赤いTRIGGEREDバーの上で震えます。
- **Spin:** 丸く切り抜いたアバターや画像が回り続けます。
- **Wanted:** アバターや画像を使った古い指名手配ポスター。
- **RIP:** アバターや画像を墓石に。

### 絵文字とスタンプ

- **Emoji:** すべてのサーバーの絵文字を1つのピッカーに。
  - 全サーバーを1本のバーに。フォルダー付きのお気に入り、最近使ったもの
  - すべてのサーバーから検索
  - 管理しているサーバーに絵文字を追加。名前の確認と残り枠も表示
- **Stickers:** すべてのサーバーのスタンプを1つのピッカーに。
  - フォルダー付きのお気に入り、すべてのサーバーから検索
  - 管理しているサーバーにスタンプを追加
- **Emoji Downloader:** サーバーの絵文字とスタンプを保存。
  - 絵文字、リアクション、スタンプを右クリックして保存
  - サーバー全体を1つのzipに

### チャット

- **Chat Summary:** 最後のメッセージ以降のチャットをClaudeが要約。
  - 見えるのは自分だけ
  - 特定のメッセージから今まで、分割して、または直近の数時間
  - 読み取るメッセージは自分のキーでClaudeに送られます
- **Image Finder:** 画像を説明すると、Claudeがチャンネル内から探します。
  - 見つかったメッセージへのリンク
  - チャンネルの画像の縮小版が自分のキーでClaudeに送られます
- **Auto Translate:** ほかの言語のメッセージを、その下に翻訳。
  - 人ごと、チャンネルごと、またはすべて
  - 自分のメッセージを送る前に相手の言語へ
  - メッセージの本文だけがGoogle翻訳に送られ、名前は送られません
- **Messages:** 削除・編集されたメッセージを、自分だけ読めるまま残します。
  - 削除されたメッセージをチャット内と検索できる一覧に表示
  - 編集前の内容。右クリックで消せます
  - 投稿へのリンクを書き換えて動画を再生できるように
  - 除外したチャンネル、サーバー、人は対象外

### メンバーと音声

- **People:** ロールの色、リアクションした人、メンバー数、タイムゾーン。
  - メンション、音声チャンネル、リアクション一覧にロールの色を表示
  - 各リアクションに、押した人の小さなアバターを表示
  - その人を初めて見た日時と、以前の名前
  - メッセージの横にその人の現地時刻を表示
- **Voice:** 音声チャンネルにいる人の表示と操作ボタン。
  - 権限がある場所で、移動、ミュート、スピーカーミュート、切断
  - 全員を一度に移動またはミュート
  - 偽のスピーカーミュート、移動させない
  - 出入りの記録（Fluxerを閉じるまで）
- **Privacy:** 入力中を隠す、リンクをきれいに、画像をきれいに。
  - ほかの人に「入力中…」が表示されません
  - 送るリンクから追跡用の部分を取り除きます
  - アップロード前に画像から位置、カメラ、日付を取り除きます。ファイル名はランダム
- **Audit Log:** サーバーの監査ログを読み、検索し、書き出せます。
  - だれが何を、いつ、なぜ行ったかを、変更前後とともに表示
  - 人、種類、日付で絞り込み、ファイルに保存
  - 閲覧権限のあるサーバーのみ

### Fluxer本体

- **Menus:** 右クリックの項目を隠す、まとめる、名前を変える。
  - 各項目：表示、「その他」内、非表示、または自分で付けた名前
  - メニューごと：人、メッセージ、チャンネル、サーバー

プラグインの新しいコピーは、**更新を確認**を押したときだけ、しかもこのリポジトリの一覧にあるファイルと完全に同じ場合（SHA-256）だけ入ります。ブラウザーでは、これと自分のプラグインのためにもう一つ、拡張機能のページの**ユーザー スクリプトを許可する**（Allow user scripts）が必要です。

### 自分のプラグイン

自分や他の人が書いたプラグインを追加できます：aGメニュー → **プラグインストア** → **自分のプラグイン…** → **プラグインファイルを追加…**。先に名前とコードが表示され、オフの状態で始まります。こうしたプラグインは、Fluxerで見えるものを読み、あなたとして操作し、自分でインターネットに接続できます。信頼できるものだけを追加してください。作り方は [PLUGINS.md](PLUGINS.md)（英語）にあります。

## 知っておいてほしいこと

- **Messages** は削除・編集されたメッセージを、あなただけに見える形で残します。理由があって消した人もいるかもしれません。配慮して使ってください。人、チャンネル、サーバーを除外できます。
- **埋め込みを修正**（オフ）は、あなたが送るX、Instagram、TikTokなどのリンクを、チャットで動画が再生されるよう、他の人が運営するサイト（fxtwitter.comなど）のリンクに変えます。
- Fluxerはいつでもサイトを変更する可能性があり、その場合プラグインは更新されるまで動かないことがあります。アドオンの利用はご自身の判断です。Fluxerの規約を確認してください。

## 保存場所

デスクトップアプリ：ユーザーフォルダーの `aGolden\aGoldenForFluxer` にある `settings.json`。ブラウザー：拡張機能専用の領域。設定、お気に入り、残したメッセージ、自分のプラグイン、キーが入ります。キーは暗号化されていないため、あなたのパソコンのアカウントやブラウザープロファイルを使える人なら読める可能性があります。

**設定 → バックアップと復元**で、キー以外のすべてをダウンロードフォルダーの1つのファイルに保存できます。

## インターネットへ送信する内容

自動では何も送りません。以下はどれも許可するまでオフで、許可の前にもう一度確認されます：

| | | |
|---|---|---|
| **GIFサイト** | GIPHY、Klipy、Imgur、Redditに検索した言葉が送られます（GIF Picker）。 | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | 翻訳するメッセージの本文が、名前なしで送られます（Auto Translate）。 | `translate.googleapis.com` |
| **Claude** | 質問したメッセージや画像が自分のキーで送られます（Chat Summary、Image Finder、Media Viewer、GIF Picker）。 | `api.anthropic.com` |
| **プラグインの更新** | GitHub。プラグインストアで「更新を確認」を押したときだけ。 | `raw.githubusercontent.com` |

プラグインがFluxerで行うこと（チャンネルの画像を読む、監査ログを開く、ボイスで人を移動する、絵文字を追加する）は、あなたが頼んだとき、またはオンにしたオプションが必要とするときに、あなたとして今いるFluxerサーバーへ送られます。

設定、お気に入り、キーはこのコンピューターに残ります。作者には何も送られず、ログ、広告、統計もありません。

<a id="check"></a>

## 自分で確認する

- **コード**はすべてここにあります：`extension/` は読み込むものそのもの、`desktop/` はデスクトップアプリに入れるためのもの、`store/` はプラグインストアが読むものです。

- **GitHubがビルド：** どのリリースもGitHub Actionsがこのコードから作ります（[`build.yml`](.github/workflows/build.yml)）。手作業でのアップロードはありません。署名付きの記録も残り、[GitHub CLI](https://cli.github.com)で確認できます：

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256とVirusTotal：** 各リリースにファイルのSHA-256とスキャン結果へのリンクがあります。

## 削除方法

**設定 → 危険な操作 → すべて消去**で保存内容を空にします。その後、デスクトップアプリでは：Fluxerを終了し、`Remove from Fluxer.cmd` をダブルクリックして、`aGolden\aGoldenForFluxer` フォルダーを消します。ブラウザーでは：拡張機能のページで**削除**を押し、フォルダーを消します。

## 備考

- 趣味のプロジェクトです。現状のまま、無保証で提供します。
- GIFは[gifenc](https://github.com/mattdesl/gifenc)、zipは[fflate](https://github.com/101arrowz/fflate)で作っています（どちらもMIT）。ライセンスは `extension/THIRD-PARTY.txt` にあります。
- 不具合を見つけたら[Issueを開いてください](../../issues/new/choose)（個人情報は書かないでください）。セキュリティの問題は[SECURITY.md](.github/SECURITY.md)へ。aG メニューの **設定 → アイデアの提案・不具合の報告** からもこのページを開けます。

## 変更点

[CHANGELOG.md](CHANGELOG.md)を参照（英語）。

## ライセンス

[MIT](LICENSE)
