<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Fluxer 데스크톱 앱과 브라우저에서 쓰는 플러그인입니다. 더 큰 GIF 선택기, 미디어 뷰어, 번역, 채팅 요약, 모든 서버의 이모지와 스티커, 서버 도구, 재미있는 GIF가 있습니다. 메시지 입력란 옆의 금색 aG 버튼으로 메뉴를 엽니다.

무료 오픈 소스입니다. 다운로드 파일은 GitHub가 이 저장소의 코드로 빌드하며, 직접 확인할 수 있습니다([직접 확인하기](#check) 참고).

**직접 켜기 전까지 모두 꺼져 있습니다.** Fluxer가 만들거나 보증한 것이 아닙니다.

## 언어

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15개 언어: 메뉴, 플러그인 스토어, 설정 페이지. 플러그인 자체 화면은 아직 영어입니다. 영어를 제외한 언어는 AI로 번역해 조금 딱딱한 문장이 있을 수 있습니다. 수정 제안을 환영합니다(이슈를 열어 주세요).

## 특별 감사

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## 미리보기

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="플러그인 스토어"></a><br><b>플러그인 스토어</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="플러그인"></a><br><b>플러그인</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="첫 단계"></a><br><b>첫 단계</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="설정"></a><br><b>설정</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="홈"></a><br><b>홈</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="인터넷에서 갈 수 있는 곳"></a><br><b>인터넷에서 갈 수 있는 곳</b></td></tr>
</table>

<a id="install"></a>

## 설치

**Windows용 Fluxer 데스크톱 앱**과 컴퓨터의 **Chrome, Edge, Brave, Opera, Vivaldi**(Chromium 120 이상)에서 작동합니다. 내려받는 파일은 하나입니다. Firefox와 휴대폰 앱에서는 작동하지 않으며, Mac이나 Linux의 데스크톱 앱에서는 시험하지 않았습니다.

[최신 릴리스](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest)에서 **`aGolden-for-Fluxer-….zip`** 을 내려받아 계속 보관할 폴더에 압축을 풉니다.

### Fluxer 데스크톱 앱 (Windows)

1. Fluxer를 종료합니다: 시계 옆 아이콘을 오른쪽 클릭하고 종료를 고릅니다.
2. 그 폴더의 `Install in Fluxer.cmd` 를 두 번 클릭합니다. 인터넷에서 온 파일이라 Windows가 먼저 물을 수 있습니다. 일반 텍스트이므로 실행하기 전에 읽어 볼 수 있습니다.
3. Fluxer를 열거나 새로 고친 뒤 메시지 입력란 옆의 금색 aG 버튼을 누릅니다. **첫 단계** 화면에서 원하는 것을 고릅니다.

Fluxer가 업데이트되면 플러그인이 다시 빠집니다. `Open Fluxer with plugins.cmd` 는 플러그인을 다시 넣고 Fluxer를 엽니다. 바로 가기를 만들어 그것으로 Fluxer를 여세요. 위치는 사용자 폴더의 `aGolden\aGoldenForFluxer` 입니다. 또는 aG 메뉴의 **설정** 에서 **Fluxer 업데이트 후 플러그인 다시 넣기** 를 켜세요. `Install in Fluxer.cmd` 도 이것을 한 번 물어봅니다.

Fluxer 자체 파일은 그대로입니다. 플러그인이 들어 있는 동안 `app.asar` 의 이름만 바뀝니다.

### 데스크톱 앱에 직접 넣기, .cmd 파일 없이 (Windows)

1. Fluxer를 종료합니다: 시계 옆 아이콘을 오른쪽 클릭하고 종료를 고릅니다.
2. 사용자 폴더에 `aGolden\aGoldenForFluxer` 폴더를 만들고 압축을 푼 폴더의 내용을 모두 그 안에 복사합니다.
3. 파일 탐색기의 주소 표시줄에 `%LOCALAPPDATA%\fluxer_desktop\current\resources` 를 붙여 넣어 열고, 내려받은 파일의 `desktop` 폴더에 있는 `app` 폴더를 그곳에 복사합니다. 이미 `app` 폴더가 있으면 다른 추가 기능이 쓰는 것이니 멈추세요.
4. 같은 폴더에서 파일 `app.asar` 의 이름을 `_app.asar` 로, 폴더 `app.asar.unpacked` 의 이름을 `_app.asar.unpacked` 로 바꿉니다.
5. Fluxer를 열거나 새로 고친 뒤 메시지 입력란 옆의 금색 aG 버튼을 누릅니다. **첫 단계** 화면에서 원하는 것을 고릅니다.

Fluxer가 업데이트된 뒤에는 Fluxer를 종료하고 3단계와 4단계를 다시 하세요. 직접 빼려면: Fluxer를 종료하고 그 `app` 폴더를 지운 다음 `_app.asar` 와 `_app.asar.unpacked` 의 이름을 원래대로 돌려놓습니다.

### 브라우저

1. `chrome://extensions`(Edge: `edge://extensions`)를 열고 **개발자 모드**를 켭니다.
2. **압축해제된 확장 프로그램을 로드합니다**를 누르고 `manifest.json`이 있는 폴더를 고릅니다.
3. Fluxer를 열거나 새로 고친 뒤 메시지 입력란 옆의 금색 aG 버튼을 누릅니다. **첫 단계** 화면에서 원하는 것을 고릅니다.

fluxer.com에서 작동합니다. 자체 Fluxer 서버라면: 확장 프로그램 아이콘을 오른쪽 클릭 → 옵션 → **내 서버 추가**. 브라우저가 먼저 묻습니다.

업데이트하려면: 새 버전으로 똑같이 하세요(브라우저: 같은 폴더에 풀고 확장 프로그램 페이지에서 ⟳ 를 누릅니다). 설정은 그대로 남습니다.

## 플러그인

메뉴 안의 스토어에 플러그인 26개가 있습니다. 내려받은 파일에 들어 있어 추가할 때 인터넷이 필요 없고, 모두 옵션이 꺼진 상태로 시작합니다.

### 사진과 GIF

- **GIF Picker:** 더 큰 GIF 선택창.
  - Fluxer 자체 GIF, GIPHY, Klipy, Imgur, Reddit을 사이트마다 한 줄씩(GIPHY, Klipy, Imgur는 본인의 무료 키 필요)
  - 폴더로 정리하는 즐겨찾기를 원하는 만큼, 백업과 복원 가능
  - 최근 보낸 항목, 크기 조절, 콘텐츠 안전 등급
  - 원하는 GIF를 말로 설명하기(Claude, 본인 키 사용)
- **Media Viewer:** 채널이나 서버의 모든 사진, GIF, 동영상, 파일을 한눈에.
  - 종류, 사람, 단어로 거르기. 오래된 순 또는 최신 순
  - 동영상 조작과 단축키. 아바타와 배너를 원본 크기로
  - 사진을 설명해서 찾기(Claude, 본인 키 사용)
- **Reverse:** GIF를 거꾸로, 또는 앞으로 갔다가 거꾸로 재생.
- **PetPet:** 누군가의 아바타나 사진을 쓰다듬는 손 GIF.
- **TomaTomato:** 누군가의 아바타나 사진에 토마토가 날아듭니다.
- **Bonk:** 나무망치가 누군가의 아바타나 사진을 때립니다.
- **Slap:** 누군가의 아바타나 사진에 거대한 손등 따귀를 날립니다.
- **Jail:** 누군가의 아바타나 사진 앞에 쇠창살이 내려옵니다.
- **Party:** 누군가의 아바타나 사진이 색종이와 함께 온갖 색으로 튀어 오릅니다.
- **Speech Bubble:** 말풍선 밈: 사진에서 오려낸 투명한 말풍선.
- **Triggered:** 누군가의 아바타나 사진이 빨간 TRIGGERED 띠 위에서 떨립니다.
- **Spin:** 둥글게 오린 아바타나 사진이 계속 돕니다.
- **Wanted:** 누군가의 아바타나 사진이 들어간 옛날 현상수배 포스터.
- **RIP:** 누군가의 아바타나 사진을 묘비에.

### 이모지와 스티커

- **Emoji:** 모든 서버의 이모지를 한 선택창에.
  - 모든 서버를 한 줄에, 폴더 즐겨찾기, 최근 사용
  - 내 모든 서버에서 검색
  - 관리하는 서버에 이모지 추가. 이름 확인과 남은 자리 표시
- **Stickers:** 모든 서버의 스티커를 한 선택창에.
  - 폴더 즐겨찾기, 내 모든 서버에서 검색
  - 관리하는 서버에 스티커 추가
- **Emoji Downloader:** 서버의 이모지와 스티커를 저장.
  - 이모지, 반응, 스티커를 마우스 오른쪽 버튼으로 눌러 저장
  - 서버 전체를 zip 하나로

### 채팅

- **Chat Summary:** 마지막 메시지 이후의 채팅을 Claude가 요약합니다.
  - 나만 볼 수 있습니다
  - 특정 메시지부터 지금까지, 나눠서, 또는 최근 몇 시간
  - 읽는 메시지는 본인 키로 Claude에 전송됩니다
- **Image Finder:** 사진을 설명하면 Claude가 채널에서 찾습니다.
  - 찾은 메시지로 가는 링크
  - 채널 사진의 작은 사본이 본인 키로 Claude에 전송됩니다
- **Auto Translate:** 다른 언어의 메시지를 바로 아래에 번역.
  - 한 사람, 한 채널 또는 전부
  - 보내기 전에 내 메시지를 상대의 언어로
  - 메시지 내용만 Google 번역으로 가고 이름은 가지 않습니다
- **Messages:** 삭제되거나 수정된 메시지를 나만 계속 읽을 수 있습니다.
  - 삭제된 메시지를 채팅과 검색 가능한 목록에 표시
  - 수정 전 내용. 마우스 오른쪽 버튼으로 없앨 수 있습니다
  - 게시물 링크를 바꿔서 동영상이 재생되게 합니다
  - 제외한 채널, 서버, 사람은 해당되지 않습니다

### 사람과 음성

- **People:** 역할 색상, 반응한 사람, 멤버 수, 시간대.
  - 멘션, 음성 채널, 반응 목록에 역할 색상 표시
  - 반응마다 누른 사람의 작은 아바타
  - 누군가를 처음 본 때와 예전 이름
  - 메시지 옆에 그 사람의 현지 시각
- **Voice:** 음성 채널에 있는 사람과 그에 대한 버튼.
  - 권한이 있는 곳에서 이동, 음소거, 헤드셋 끄기, 연결 끊기
  - 모두 한 번에 이동하거나 음소거
  - 가짜 헤드셋 끄기, 나를 옮기지 않기
  - 드나든 사람의 기록(Fluxer를 닫을 때까지)
- **Privacy:** 조용한 입력, 깨끗한 링크, 깨끗한 사진.
  - 다른 사람에게 "입력 중…"이 보이지 않습니다
  - 보내는 링크에서 추적 요소를 뺍니다
  - 업로드 전에 사진에서 위치, 카메라, 날짜를 뺍니다. 파일 이름은 무작위
- **Audit Log:** 서버의 감사 로그를 읽고 검색하고 내보냅니다.
  - 누가 무엇을 언제 왜 했는지, 전후 내용과 함께
  - 사람, 종류, 날짜로 거르고 파일로 저장
  - 볼 수 있는 권한이 있는 서버에서만

### Fluxer 자체

- **Menus:** 오른쪽 클릭 항목을 숨기거나 접거나 이름을 바꿉니다.
  - 항목마다: 표시, 더 보기 안, 숨김, 또는 직접 정한 이름
  - 메뉴마다: 사람, 메시지, 채널, 서버

플러그인의 새 사본은 **업데이트 확인**를 누를 때만, 그리고 이 저장소 목록의 파일과 정확히 같을 때만(SHA-256) 받습니다. 브라우저에서는 이 기능과 내 플러그인을 위해 확장 프로그램 페이지에서 **사용자 스크립트 허용**(Allow user scripts)을 하나 더 켜야 합니다.

### 내 플러그인

직접 만들었거나 다른 사람이 만든 플러그인을 추가할 수 있습니다: aG 메뉴 → **플러그인 스토어** → **내 플러그인…** → **플러그인 파일 추가…**. 먼저 이름과 코드를 보여 주고, 꺼진 상태로 시작합니다. 이런 플러그인은 Fluxer에서 보이는 것을 읽고, 나처럼 행동하고, 스스로 인터넷에 연결할 수 있으니 믿을 수 있는 것만 추가하세요. 만드는 방법은 [PLUGINS.md](PLUGINS.md)(영어)에 있습니다.

## 알아 두기

- **Messages** 는 삭제되거나 수정된 메시지를 나에게만 보이게 남깁니다. 누군가 이유가 있어 지웠을 수 있으니 배려해 주세요. 사람, 채널, 서버를 제외할 수 있습니다.
- **미리보기 고치기**(꺼짐)는 내가 보내는 X, Instagram, TikTok 등의 링크를 다른 사람이 운영하는 사이트(fxtwitter.com 등)의 링크로 바꿔 채팅에서 동영상이 재생되게 합니다.
- Fluxer는 언제든 사이트를 바꿀 수 있고, 그러면 업데이트될 때까지 플러그인이 작동하지 않을 수 있습니다. 부가 기능 사용은 본인의 선택입니다. Fluxer 약관을 확인하세요.

## 저장 위치

데스크톱 앱: 사용자 폴더의 `aGolden\aGoldenForFluxer` 에 있는 `settings.json` 파일. 브라우저: 확장 프로그램 전용 저장 공간. 설정, 즐겨찾기, 남겨 둔 메시지, 내 플러그인, 내 키가 들어 있습니다. 키는 암호화되지 않으므로 내 컴퓨터 계정이나 브라우저 프로필을 쓸 수 있는 사람은 읽을 수 있습니다.

**설정 → 백업과 복원**는 키를 제외한 모든 것을 다운로드 폴더의 파일 하나에 담습니다.

## 인터넷으로 전송하는 내용

스스로 보내는 것은 없습니다. 아래 항목은 허용하기 전까지 모두 꺼져 있고, 한 번 더 묻습니다:

| | | |
|---|---|---|
| **GIF 사이트** | GIPHY, Klipy, Imgur, Reddit이 검색어를 받습니다(GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | 번역하는 메시지의 내용을 이름 없이 받습니다(Auto Translate). | `translate.googleapis.com` |
| **Claude** | 질문한 메시지나 사진을 본인 키로 받습니다(Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **플러그인 업데이트** | GitHub, 플러그인 스토어에서 업데이트 확인을 누를 때만. | `raw.githubusercontent.com` |

플러그인이 Fluxer에서 하는 일(채널의 사진 읽기, 감사 로그 열기, 음성에서 사람 옮기기, 이모지 추가)은 내가 요청하거나 켜 둔 옵션에 필요할 때 내 이름으로 지금 있는 Fluxer 서버에 전송됩니다.

설정, 즐겨찾기, 키는 이 컴퓨터에만 남습니다. 제작자에게 아무것도 보내지 않으며 로그, 광고, 통계가 없습니다.

<a id="check"></a>

## 직접 확인하기

- **코드**는 모두 여기에 있습니다: `extension/`은 불러오는 것 그대로이고, `desktop/`는 데스크톱 앱에 넣는 부분이며, `store/`는 플러그인 스토어가 읽는 것입니다.

- **GitHub가 빌드:** 모든 릴리스는 GitHub Actions가 이 코드로 만듭니다([`build.yml`](.github/workflows/build.yml)). 손으로 올리는 것은 없습니다. 서명된 기록도 남기며 [GitHub CLI](https://cli.github.com)로 확인할 수 있습니다:

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256과 VirusTotal:** 릴리스마다 파일의 SHA-256과 검사 결과 링크가 있습니다.

## 제거하기

**설정 → 위험 구역 → 모두 지우기**로 저장된 것을 비웁니다. 그런 다음 데스크톱 앱에서는: Fluxer를 종료하고 `Remove from Fluxer.cmd` 를 두 번 클릭한 뒤 `aGolden\aGoldenForFluxer` 폴더를 지웁니다. 브라우저에서는: 확장 프로그램 페이지에서 **삭제**를 누르고 폴더를 지웁니다.

## 참고 사항

- 취미 프로젝트이며, 있는 그대로 보증 없이 제공합니다.
- GIF는 [gifenc](https://github.com/mattdesl/gifenc), zip은 [fflate](https://github.com/101arrowz/fflate)로 만듭니다(둘 다 MIT). 라이선스는 `extension/THIRD-PARTY.txt`에 있습니다.
- 버그를 찾았나요? [이슈를 열어 주세요](../../issues/new/choose)(개인 정보는 빼 주세요). 보안 문제는 [SECURITY.md](.github/SECURITY.md)를 보세요. aG 메뉴의 **설정 → 아이디어 제안 또는 버그 신고** 에서도 이 페이지를 열 수 있습니다.

## 변경 사항

[CHANGELOG.md](CHANGELOG.md)를 보세요(영어).

## 라이선스

[MIT](LICENSE)
