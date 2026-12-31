<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

用於 Fluxer 桌面應用程式和瀏覽器的外掛：更大的 GIF 選擇器、媒體檢視器、翻譯、聊天摘要、集中顯示所有伺服器的表情符號和貼圖、伺服器工具和趣味 GIF。按訊息框旁邊的金色 aG 按鈕即可開啟選單。

免費且開源。下載檔案由 GitHub 以本儲存庫的程式碼建置，您可以自行驗證（見[自行驗證](#check)）。

**在您開啟之前，一切都是關閉的。** 並非由 Fluxer 製作或認可。

## 語言

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 種語言：選單、外掛商店和設定頁面。外掛自己的畫面目前是英文。除英文外都由 AI 翻譯，個別句子可能有些生硬：歡迎指正（請開 issue）。

## 特別感謝

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## 預覽

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="外掛商店"></a><br><b>外掛商店</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="外掛"></a><br><b>外掛</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="第一步"></a><br><b>第一步</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="設定"></a><br><b>設定</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="首頁"></a><br><b>首頁</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="可以連線到哪些網站"></a><br><b>可以連線到哪些網站</b></td></tr>
</table>

<a id="install"></a>

## 安裝

適用於 **Windows 上的 Fluxer 桌面應用程式**，以及電腦上的 **Chrome、Edge、Brave、Opera 和 Vivaldi**（Chromium 120 或更新）。兩者用同一個下載。不適用於 Firefox 和手機應用程式；未在 Mac 或 Linux 的桌面應用程式中試過。

從[最新版本](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest)下載 **`aGolden-for-Fluxer-….zip`**，解壓縮到一個您會保留的資料夾。

### 在 Fluxer 桌面應用程式中（Windows）

1. 結束 Fluxer：在時鐘旁的圖示上按右鍵，選擇結束。
2. 按兩下該資料夾裡的 `Install in Fluxer.cmd`。檔案來自網際網路，Windows 可能會先詢問；它是純文字，您可以先讀一遍再執行。
3. 開啟或重新整理 Fluxer，按訊息框旁邊的金色 aG 按鈕。在**第一步**裡選擇您想要的內容。

Fluxer 更新後會把外掛去掉。`Open Fluxer with plugins.cmd` 會把它們放回去並開啟 Fluxer：請為它建立捷徑，用它開啟 Fluxer。它在您使用者資料夾的 `aGolden\aGoldenForFluxer` 裡。或者在 aG 選單的 **設定** 中開啟 **Fluxer 更新後把外掛放回去**。`Install in Fluxer.cmd` 也會問您一次。

Fluxer 自己的檔案保持原樣：只有 `app.asar` 在外掛裝入期間換了名字。

### 手動裝入桌面應用程式，不用 .cmd 檔案（Windows）

1. 結束 Fluxer：在時鐘旁的圖示上按右鍵，選擇結束。
2. 在您的使用者資料夾中新增 `aGolden\aGoldenForFluxer` 資料夾，把解壓縮後資料夾裡的所有內容複製進去。
3. 把 `%LOCALAPPDATA%\fluxer_desktop\current\resources` 貼到檔案總管的網址列，再把下載內容 `desktop` 資料夾裡的 `app` 資料夾複製到開啟的資料夾中。如果那裡已經有 `app` 資料夾，請停下：另一個附加元件正在使用它。
4. 在同一個資料夾中，把檔案 `app.asar` 改名為 `_app.asar`，把資料夾 `app.asar.unpacked` 改名為 `_app.asar.unpacked`。
5. 開啟或重新整理 Fluxer，按訊息框旁邊的金色 aG 按鈕。在**第一步**裡選擇您想要的內容。

Fluxer 更新後，請結束 Fluxer，再做一遍第 3 步和第 4 步。要手動去掉外掛：結束 Fluxer，刪除那個 `app` 資料夾，並把 `_app.asar` 和 `_app.asar.unpacked` 改回原來的名字。

### 在瀏覽器中

1. 開啟 `chrome://extensions`（Edge：`edge://extensions`），開啟**開發人員模式**。
2. 按**載入未封裝項目**，選擇包含 `manifest.json` 的資料夾。
3. 開啟或重新整理 Fluxer，按訊息框旁邊的金色 aG 按鈕。在**第一步**裡選擇您想要的內容。

可在 fluxer.com 使用。如果是您自己的 Fluxer 伺服器：在擴充功能圖示上按右鍵 → 選項 → **新增你自己的伺服器**；瀏覽器會先詢問。

更新方法：用新版本再做一遍同樣的步驟（在瀏覽器中：解壓縮到同一個資料夾，在擴充功能頁面按 ⟳）。您的設定會保留。

## 外掛

選單裡的外掛商店有 26 個外掛。它們隨下載一起提供，新增時不需要連線，每個外掛開始時選項都是關閉的。

### 圖片與 GIF

- **GIF Picker:** 更大的 GIF 選擇器。
  - Fluxer 內建的 GIF、GIPHY、Klipy、Imgur 和 Reddit，每個網站一列（GIPHY、Klipy 和 Imgur 需要你自己的免費金鑰）
  - 有資料夾的收藏，數量不限；可備份與還原
  - 最近傳送、大小滑桿、內容安全等級
  - 描述你想要的 GIF（Claude，使用你自己的金鑰）
- **Media Viewer:** 頻道或伺服器的所有圖片、GIF、影片和檔案集中顯示。
  - 依類型、成員或文字篩選；最舊或最新優先
  - 影片控制與快速鍵；以原尺寸檢視頭像和橫幅
  - 描述圖片來尋找（Claude，使用你自己的金鑰）
- **Reverse:** 倒轉播放 GIF，或先正放再倒放。
- **PetPet:** 一隻手撫摸某人頭像或圖片的 GIF。
- **TomaTomato:** 向某人的頭像或圖片丟番茄。
- **Bonk:** 木槌敲打某人的頭像或圖片。
- **Slap:** 用巨大的手背給某人的頭像或圖片一記耳光。
- **Jail:** 鐵欄杆落在某人的頭像或圖片前。
- **Party:** 某人的頭像或圖片伴隨彩紙變換各種顏色跳動。
- **Speech Bubble:** 對話泡泡梗圖：從圖片剪出的透明泡泡。
- **Triggered:** 某人的頭像或圖片在紅色 TRIGGERED 橫條上方抖動。
- **Spin:** 某人的頭像或圖片剪成圓形不停旋轉。
- **Wanted:** 有某人頭像或圖片的舊式通緝海報。
- **RIP:** 把某人的頭像或圖片放在墓碑上。

### 表情符號與貼圖

- **Emoji:** 所有伺服器的表情符號集中在一個選擇器。
  - 所有伺服器在同一欄，有資料夾的收藏，最近使用
  - 在你的所有伺服器中搜尋
  - 在你管理的伺服器新增表情符號，會檢查名稱和剩餘位置
- **Stickers:** 所有伺服器的貼圖集中在一個選擇器。
  - 有資料夾的收藏，在你的所有伺服器中搜尋
  - 在你管理的伺服器新增貼圖
- **Emoji Downloader:** 儲存伺服器的表情符號和貼圖。
  - 在表情符號、反應或貼圖上按右鍵即可儲存
  - 整個伺服器存成一個 zip

### 聊天

- **Chat Summary:** Claude 摘要你上一則訊息之後的聊天。
  - 只有你看得到
  - 從某則訊息到現在、分段，或最近幾小時
  - 讀取的訊息會使用你自己的金鑰傳送給 Claude
- **Image Finder:** 描述圖片，Claude 會在頻道中找到它。
  - 找到的訊息連結
  - 頻道圖片的縮小副本會使用你自己的金鑰傳送給 Claude
- **Auto Translate:** 其他語言的訊息，在下方顯示翻譯。
  - 某位成員、某個頻道或全部
  - 傳送前把你自己的訊息翻成對方的語言
  - 只有訊息文字會傳送給 Google 翻譯，不含名字
- **Messages:** 已刪除和已編輯的訊息仍可閱讀，只有你看得到。
  - 已刪除的訊息會在聊天和可搜尋的清單中標示
  - 編輯前的內容；按右鍵可關閉
  - 改寫貼文連結，讓其中的影片可以播放
  - 不包括你排除的頻道、伺服器或成員

### 成員與語音

- **People:** 身分組顏色、誰做了反應、成員數、時區。
  - 在提及、語音頻道和反應清單中顯示身分組顏色
  - 每個反應旁顯示反應者的小頭像
  - 你第一次見到某人的時間和其用過的名字
  - 在訊息旁顯示對方的當地時間
- **Voice:** 顯示語音頻道裡的人，並提供操作按鈕。
  - 在你有權限的地方移動、靜音、拒聽或中斷成員
  - 一次移動或靜音所有人
  - 假裝拒聽、不要移動我
  - 進出記錄，直到你關閉 Fluxer
- **Privacy:** 靜默輸入、乾淨連結、乾淨圖片。
  - 別人看不到「正在輸入…」
  - 移除你傳送的連結中的追蹤部分
  - 上傳前移除圖片中的位置、相機和日期；隨機檔名
- **Audit Log:** 閱讀、搜尋和匯出伺服器的稽核記錄。
  - 誰在何時因何做了什麼，並顯示前後變化
  - 依成員、類型和日期篩選；存成檔案
  - 僅限你有權檢視的伺服器

### Fluxer 本身

- **Menus:** 隱藏、收合或重新命名右鍵選單選項。
  - 每一項：顯示、放入「更多」、隱藏，或自訂名稱
  - 每個選單：成員、訊息、頻道、伺服器

只有當您按下**檢查更新**，而且檔案與本儲存庫清單中的完全一致（SHA-256）時，才會取得外掛的新版本。為此以及為了您自己的外掛，瀏覽器還需要您在擴充功能頁面開啟**允許使用者指令碼**（Allow user scripts）。

### 你自己的外掛

您可以新增自己或別人寫的外掛：aG 選單 → **外掛商店** → **你自己的外掛…** → **新增外掛檔案…**。您會先看到它的名稱和程式碼，它開始時是關閉的。這樣的外掛可以讀取您在 Fluxer 中看到的內容、以您的身分操作並自行連線，所以請只新增您信任的。[PLUGINS.md](PLUGINS.md)（英文）介紹如何製作。

## 須知

- **Messages** 會保留已刪除和已編輯的訊息，只有您看得到。別人刪除內容可能有其原因：請謹慎看待。您可以排除某些人、頻道和伺服器。
- **修復嵌入**（關閉）會把您傳送的 X、Instagram、TikTok 等連結改為他人經營的網站（如 fxtwitter.com）的連結，讓影片能在聊天中播放。
- Fluxer 隨時可能更改網站；屆時外掛可能失效，直到更新為止。是否使用附加元件由您決定：請查看 Fluxer 的條款。

## 資料存放位置

在桌面應用程式中：您使用者資料夾 `aGolden\aGoldenForFluxer` 裡的 `settings.json` 檔案。在瀏覽器中：擴充功能自己的儲存空間。其中有設定、收藏、保留的訊息、您自己的外掛和您的金鑰。金鑰在那裡沒有加密，能使用您電腦帳戶或瀏覽器設定檔的人可能讀到它們。

**設定 → 備份與還原**會把除金鑰外的所有內容存成下載資料夾中的一個檔案。

## 它透過網路傳送什麼

不會自行傳送任何內容。以下每一處在您允許之前都是關閉的，允許時會再詢問一次：

| | | |
|---|---|---|
| **GIF 網站** | GIPHY、Klipy、Imgur 和 Reddit 會收到你搜尋的字詞（GIF Picker）。 | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | 會收到你翻譯的訊息文字，不含名字（Auto Translate）。 | `translate.googleapis.com` |
| **Claude** | 會收到你詢問的訊息或圖片，使用你自己的金鑰（Chat Summary、Image Finder、Media Viewer、GIF Picker）。 | `api.anthropic.com` |
| **外掛更新** | GitHub，僅在你於外掛商店按下「檢查更新」時。 | `raw.githubusercontent.com` |

外掛在 Fluxer 中做的事（讀取頻道的圖片、開啟稽核記錄、在語音中移動某人、新增表情符號）會在您要求時，或您開啟的選項需要時，以您的身分傳送到您所在的 Fluxer 伺服器。

你的設定、收藏和金鑰都留在這台電腦上。不會傳送任何內容給製作者，也沒有記錄、廣告或統計。

<a id="check"></a>

## 自行驗證

- **程式碼**全部在這裡：`extension/` 就是您載入的內容，`desktop/` 是把它放進桌面應用程式的部分，`store/` 是外掛商店讀取的內容。

- **由 GitHub 建置：** 每個版本都由 GitHub Actions 以這些程式碼製作（[`build.yml`](.github/workflows/build.yml)）；沒有任何手動上傳。它還會簽署一份記錄，可用 [GitHub CLI](https://cli.github.com) 驗證：

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 和 VirusTotal：** 每個版本都列出檔案的 SHA-256 並連結其掃描結果。

## 移除它

**設定 → 危險區域 → 清除全部**會清空它保存的內容。然後，在桌面應用程式中：結束 Fluxer，按兩下 `Remove from Fluxer.cmd`，並刪除 `aGolden\aGoldenForFluxer` 資料夾。在瀏覽器中：在擴充功能頁面按**移除**，並刪除該資料夾。

## 備註

- 業餘專案，按原樣提供，不作任何保證。
- GIF 使用 [gifenc](https://github.com/mattdesl/gifenc) 製作，zip 使用 [fflate](https://github.com/101arrowz/fflate) 製作（皆為 MIT）；其授權在 `extension/THIRD-PARTY.txt`。
- 發現錯誤？請[開 issue](../../issues/new/choose)（不要包含個人資訊）。安全問題請看 [SECURITY.md](.github/SECURITY.md)。在 aG 選單中，**設定 → 提出建議或回報錯誤** 會開啟此頁面。

## 變更內容

見 [CHANGELOG.md](CHANGELOG.md)（英文）。

## 授權

[MIT](LICENSE)
