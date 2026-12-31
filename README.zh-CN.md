<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

用于 Fluxer 桌面应用和浏览器的插件：更大的 GIF 选择器、媒体查看器、翻译、聊天摘要、集中显示所有服务器的表情和贴纸、服务器工具和趣味 GIF。点按消息框旁边的金色 aG 按钮即可打开菜单。

免费且开源。下载文件由 GitHub 用本仓库的代码构建，您可以自行验证（见[自行验证](#check)）。

**在您打开之前，一切都是关闭的。** 并非由 Fluxer 制作或认可。

## 语言

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 种语言：菜单、插件商店和设置页面。插件自己的界面目前是英文。除英文外都由 AI 翻译，个别句子可能有些生硬：欢迎指正（请提交 issue）。

## 特别鸣谢

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## 预览

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="插件商店"></a><br><b>插件商店</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="插件"></a><br><b>插件</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="第一步"></a><br><b>第一步</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="设置"></a><br><b>设置</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="主页"></a><br><b>主页</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="可以连接哪些网站"></a><br><b>可以连接哪些网站</b></td></tr>
</table>

<a id="install"></a>

## 安装

适用于 **Windows 上的 Fluxer 桌面应用**，以及电脑上的 **Chrome、Edge、Brave、Opera 和 Vivaldi**（Chromium 120 或更新）。两者用同一个下载。不适用于 Firefox 和手机应用；未在 Mac 或 Linux 的桌面应用中试过。

从[最新版本](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest)下载 **`aGolden-for-Fluxer-….zip`**，解压到一个您会保留的文件夹。

### 在 Fluxer 桌面应用中（Windows）

1. 退出 Fluxer：右键点按时钟旁的图标，选择退出。
2. 双击该文件夹里的 `Install in Fluxer.cmd`。文件来自互联网，Windows 可能会先询问；它是纯文本，您可以先读一遍再运行。
3. 打开或刷新 Fluxer，点按消息框旁边的金色 aG 按钮。在**第一步**里选择您想要的内容。

Fluxer 更新后会把插件去掉。`Open Fluxer with plugins.cmd` 会把它们放回去并打开 Fluxer：请为它建一个快捷方式，用它打开 Fluxer。它在您用户文件夹的 `aGolden\aGoldenForFluxer` 里。或者在 aG 菜单的 **设置** 中打开 **Fluxer 更新后把插件放回去**。`Install in Fluxer.cmd` 也会问您一次。

Fluxer 自己的文件保持原样：只有 `app.asar` 在插件装入期间换了名字。

### 手动装入桌面应用，不用 .cmd 文件（Windows）

1. 退出 Fluxer：右键点按时钟旁的图标，选择退出。
2. 在您的用户文件夹中新建 `aGolden\aGoldenForFluxer` 文件夹，把解压后文件夹里的所有内容复制进去。
3. 把 `%LOCALAPPDATA%\fluxer_desktop\current\resources` 粘贴到文件资源管理器的地址栏，再把下载内容 `desktop` 文件夹里的 `app` 文件夹复制到打开的文件夹中。如果那里已经有 `app` 文件夹，请停下：另一个附加组件正在使用它。
4. 在同一个文件夹中，把文件 `app.asar` 改名为 `_app.asar`，把文件夹 `app.asar.unpacked` 改名为 `_app.asar.unpacked`。
5. 打开或刷新 Fluxer，点按消息框旁边的金色 aG 按钮。在**第一步**里选择您想要的内容。

Fluxer 更新后，请退出 Fluxer，再做一遍第 3 步和第 4 步。要手动去掉插件：退出 Fluxer，删除那个 `app` 文件夹，并把 `_app.asar` 和 `_app.asar.unpacked` 改回原来的名字。

### 在浏览器中

1. 打开 `chrome://extensions`（Edge：`edge://extensions`），开启**开发者模式**。
2. 点按**加载已解压的扩展程序**，选择包含 `manifest.json` 的文件夹。
3. 打开或刷新 Fluxer，点按消息框旁边的金色 aG 按钮。在**第一步**里选择您想要的内容。

可在 fluxer.com 使用。如果是您自己的 Fluxer 服务器：右键点按扩展图标 → 选项 → **添加你自己的服务器**；浏览器会先询问。

更新方法：用新版本再做一遍同样的步骤（在浏览器中：解压到同一个文件夹，在扩展页面点按 ⟳）。您的设置会保留。

## 插件

菜单里的插件商店有 26 个插件。它们随下载一起提供，添加时不需要联网，每个插件开始时选项都是关闭的。

### 图片和 GIF

- **GIF Picker:** 更大的 GIF 选择器。
  - Fluxer 自带的 GIF、GIPHY、Klipy、Imgur 和 Reddit，每个网站一行（GIPHY、Klipy 和 Imgur 需要你自己的免费密钥）
  - 带文件夹的收藏，数量不限；可备份和恢复
  - 最近发送、大小滑块、内容安全等级
  - 描述你想要的 GIF（Claude，使用你自己的密钥）
- **Media Viewer:** 频道或服务器的所有图片、GIF、视频和文件集中显示。
  - 按类型、成员或文字筛选；最旧或最新优先
  - 视频控制和快捷键；原尺寸查看头像和横幅
  - 描述图片来查找（Claude，使用你自己的密钥）
- **Reverse:** 倒放 GIF，或先正放再倒放。
- **PetPet:** 一只手抚摸某人头像或图片的 GIF。
- **TomaTomato:** 向某人的头像或图片扔番茄。
- **Bonk:** 木槌敲打某人的头像或图片。
- **Slap:** 用巨大的手背给某人的头像或图片一记耳光。
- **Jail:** 铁栏杆落在某人的头像或图片前。
- **Party:** 某人的头像或图片伴随彩纸变换各种颜色跳动。
- **Speech Bubble:** 对话气泡梗图：从图片中剪出的透明气泡。
- **Triggered:** 某人的头像或图片在红色 TRIGGERED 条上方抖动。
- **Spin:** 某人的头像或图片剪成圆形不停旋转。
- **Wanted:** 带有某人头像或图片的旧式通缉令。
- **RIP:** 把某人的头像或图片放在墓碑上。

### 表情和贴纸

- **Emoji:** 所有服务器的表情集中在一个选择器中。
  - 所有服务器在一栏中，带文件夹的收藏，最近使用
  - 在你的所有服务器中搜索
  - 向你管理的服务器添加表情，会检查名称和剩余位置
- **Stickers:** 所有服务器的贴纸集中在一个选择器中。
  - 带文件夹的收藏，在你的所有服务器中搜索
  - 向你管理的服务器添加贴纸
- **Emoji Downloader:** 保存服务器的表情和贴纸。
  - 右键点击表情、回应或贴纸即可保存
  - 整个服务器保存为一个 zip

### 聊天

- **Chat Summary:** Claude 总结你上一条消息之后的聊天。
  - 只有你能看到
  - 从某条消息到现在、分段，或最近几小时
  - 读取的消息会使用你自己的密钥发送给 Claude
- **Image Finder:** 描述图片，Claude 会在频道中找到它。
  - 找到的消息的链接
  - 频道图片的缩小副本会使用你自己的密钥发送给 Claude
- **Auto Translate:** 其他语言的消息，在下方显示翻译。
  - 某个成员、某个频道或全部
  - 发送前把你自己的消息译成对方的语言
  - 只有消息文字会发送给 Google 翻译，不含名字
- **Messages:** 已删除和已编辑的消息仍可阅读，只有你能看到。
  - 已删除的消息会在聊天和可搜索的列表中标出
  - 编辑前的内容；右键点击可关闭
  - 改写帖子链接，让其中的视频可以播放
  - 不包括你排除的频道、服务器或成员

### 成员和语音

- **People:** 身份组颜色、谁回应了、成员数、时区。
  - 在提及、语音频道和回应列表中显示身份组颜色
  - 每个回应旁显示回应者的小头像
  - 你第一次见到某人的时间和其曾用名
  - 在消息旁显示对方的当地时间
- **Voice:** 显示语音频道里的人，并提供操作按钮。
  - 在你有权限的地方移动、静音、闭听或断开成员
  - 一次移动或静音所有人
  - 假装闭听、不要移动我
  - 进出记录，直到你关闭 Fluxer
- **Privacy:** 静默输入、干净链接、干净图片。
  - 别人看不到“正在输入…”
  - 去除你发送的链接中的跟踪部分
  - 上传前去除图片中的位置、相机和日期；随机文件名
- **Audit Log:** 阅读、搜索和导出服务器的审核日志。
  - 谁在何时因何做了什么，并显示前后变化
  - 按成员、类型和日期筛选；保存为文件
  - 仅限你有权查看的服务器

### Fluxer 本身

- **Menus:** 隐藏、折叠或重命名右键菜单选项。
  - 每一项：显示、放入“更多”、隐藏，或自定义名称
  - 每个菜单：成员、消息、频道、服务器

只有当您点按**检查更新**，并且文件与本仓库清单中的完全一致（SHA-256）时，才会取得插件的新版本。为此以及为了您自己的插件，浏览器还需要您在扩展页面打开**允许运行用户脚本**（Allow user scripts）。

### 你自己的插件

您可以添加自己或别人写的插件：aG 菜单 → **插件商店** → **你自己的插件…** → **添加插件文件…**。您会先看到它的名称和代码，它开始时是关闭的。这样的插件可以读取您在 Fluxer 中看到的内容、以您的身份操作并自行联网，所以请只添加您信任的。[PLUGINS.md](PLUGINS.md)（英文）介绍如何制作。

## 须知

- **Messages** 会保留已删除和已编辑的消息，只有您能看到。别人删除内容可能有其原因：请谨慎对待。您可以排除某些人、频道和服务器。
- **修复嵌入**（关闭）会把您发送的 X、Instagram、TikTok 等链接改为他人运营的网站（如 fxtwitter.com）的链接，让视频能在聊天中播放。
- Fluxer 随时可能更改网站；届时插件可能失效，直到更新为止。是否使用附加组件由您决定：请查看 Fluxer 的条款。

## 数据存储位置

在桌面应用中：您用户文件夹 `aGolden\aGoldenForFluxer` 里的 `settings.json` 文件。在浏览器中：扩展自己的存储空间。其中有设置、收藏、保留的消息、您自己的插件和您的密钥。密钥在那里没有加密，能使用您电脑账户或浏览器个人资料的人可能读到它们。

**设置 → 备份和恢复**会把除密钥外的所有内容保存为下载文件夹中的一个文件。

## 它通过互联网发送的内容

不会自行发送任何内容。以下每一处在您允许之前都是关闭的，允许时会再询问一次：

| | | |
|---|---|---|
| **GIF 网站** | GIPHY、Klipy、Imgur 和 Reddit 会收到你搜索的词（GIF Picker）。 | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | 会收到你翻译的消息文字，不含名字（Auto Translate）。 | `translate.googleapis.com` |
| **Claude** | 会收到你询问的消息或图片，使用你自己的密钥（Chat Summary、Image Finder、Media Viewer、GIF Picker）。 | `api.anthropic.com` |
| **插件更新** | GitHub，仅当你在插件商店点击“检查更新”时。 | `raw.githubusercontent.com` |

插件在 Fluxer 中做的事（读取频道的图片、打开审核日志、在语音中移动某人、添加表情）会在您要求时，或您打开的选项需要时，以您的身份发送到您所在的 Fluxer 服务器。

你的设置、收藏和密钥都保留在这台电脑上。不会向制作者发送任何内容，也没有日志、广告或统计。

<a id="check"></a>

## 自行验证

- **代码**全部在这里：`extension/` 就是您加载的内容，`desktop/` 是把它放进桌面应用的部分，`store/` 是插件商店读取的内容。

- **由 GitHub 构建：** 每个版本都由 GitHub Actions 用这些代码制作（[`build.yml`](.github/workflows/build.yml)）；没有任何手动上传。它还会签署一份记录，可用 [GitHub CLI](https://cli.github.com) 验证：

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 和 VirusTotal：** 每个版本都列出文件的 SHA-256 并链接其扫描结果。

## 移除它

**设置 → 危险区域 → 清除全部**会清空它保存的内容。然后，在桌面应用中：退出 Fluxer，双击 `Remove from Fluxer.cmd`，并删除 `aGolden\aGoldenForFluxer` 文件夹。在浏览器中：在扩展页面点按**移除**，并删除该文件夹。

## 备注

- 业余项目，按原样提供，不作任何保证。
- GIF 使用 [gifenc](https://github.com/mattdesl/gifenc) 制作，zip 使用 [fflate](https://github.com/101arrowz/fflate) 制作（均为 MIT）；其许可证在 `extension/THIRD-PARTY.txt`。
- 发现错误？请[提交 issue](../../issues/new/choose)（不要包含个人信息）。安全问题请看 [SECURITY.md](.github/SECURITY.md)。在 aG 菜单中，**设置 → 提出建议或报告错误** 会打开此页面。

## 变更内容

见 [CHANGELOG.md](CHANGELOG.md)（英文）。

## 许可证

[MIT](LICENSE)
