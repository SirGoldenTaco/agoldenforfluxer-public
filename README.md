<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Plugins for Fluxer, in its desktop app and in your browser: a bigger GIF picker, a media viewer, translation, chat summaries, every server's emoji and stickers in one place, server tools and fun GIFs. A gold aG button beside the message box opens the menu.

Free and open source. The download is built from the code in this repository by GitHub, and you can check that yourself (see [Checking it yourself](#check)).

**Everything is off until you switch it on.** Not made or endorsed by Fluxer.

## Languages

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 languages: the menu, the plugin store and the settings page. The plugins' own screens are in English for now. All but English were translated with an AI, so a line may read a little stiffly: corrections welcome (open an issue).

## Special thanks

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Preview

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Plugin store"></a><br><b>Plugin store</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Plugins"></a><br><b>Plugins</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="First steps"></a><br><b>First steps</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Settings"></a><br><b>Settings</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Home"></a><br><b>Home</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Where it may go online"></a><br><b>Where it may go online</b></td></tr>
</table>

<a id="install"></a>

## Install

Works in the **Fluxer desktop app on Windows**, and in **Chrome, Edge, Brave, Opera and Vivaldi** on a computer (Chromium 120 or newer). It is one download for both. Not in Firefox or the phone app, and not tried in the desktop app on a Mac or Linux.

Download **`aGolden-for-Fluxer-….zip`** from the [latest release](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) and unzip it into a folder you keep.

### In the Fluxer desktop app (Windows)

1. Quit Fluxer: right-click its icon beside the clock and choose Quit.
2. Double-click `Install in Fluxer.cmd` in that folder. Windows may ask first, because the file came from the internet; it is plain text, so you can read it before you run it.
3. Open or reload Fluxer and press the gold aG button beside the message box. **First steps** lets you pick what you want.

A Fluxer update takes the plugins out again. `Open Fluxer with plugins.cmd` puts them back and opens Fluxer: make a shortcut to it and start Fluxer with that. It is in `aGolden\aGoldenForFluxer` in your user folder. Or switch on **Put the plugins back after a Fluxer update** in **Settings**, in the aG menu. `Install in Fluxer.cmd` asks you once if it should.

Fluxer's own files stay as they are: only its `app.asar` gets another name while the plugins are in.

### In the desktop app by hand, without the .cmd files (Windows)

1. Quit Fluxer: right-click its icon beside the clock and choose Quit.
2. Make the folder `aGolden\aGoldenForFluxer` in your user folder and copy everything from the unzipped folder into it.
3. Paste `%LOCALAPPDATA%\fluxer_desktop\current\resources` into File Explorer's address bar and copy the folder `app` from the download's `desktop` folder into the folder that opens. If an `app` folder is there already, stop: another add-on uses it.
4. In that same folder, rename the file `app.asar` to `_app.asar` and the folder `app.asar.unpacked` to `_app.asar.unpacked`.
5. Open or reload Fluxer and press the gold aG button beside the message box. **First steps** lets you pick what you want.

After a Fluxer update, quit Fluxer and do steps 3 and 4 again. To take the plugins out by hand: quit Fluxer, delete that `app` folder and give `_app.asar` and `_app.asar.unpacked` their old names back.

### In a browser

1. Open `chrome://extensions` (Edge: `edge://extensions`) and switch on **Developer mode**.
2. Press **Load unpacked** and choose the folder that has `manifest.json` in it.
3. Open or reload Fluxer and press the gold aG button beside the message box. **First steps** lets you pick what you want.

It works on fluxer.com. For your own Fluxer server: right-click the extension's icon → Options → **Add your own server**; your browser asks first.

To update: do the same with the new version (in a browser: unzip it over the same folder and press ⟳ on the extensions page). Your settings stay.

## The plugins

26 plugins are in the plugin store inside the menu. They come with the download, so adding one needs no internet, and each starts with its options switched off.

### Pictures and GIFs

- **GIF Picker:** A bigger GIF picker.
  - Fluxer's own GIFs, GIPHY, Klipy, Imgur and Reddit, one row per site (GIPHY, Klipy and Imgur with your own free key)
  - Favourites with folders, as many as you want; back up and restore them
  - Recently sent, a size slider, a safety rating
  - Describe the GIF you want (Claude, with your own key)
- **Media Viewer:** Every picture, GIF, video and file of a channel or server in one grid.
  - Filter by kind, person or words; oldest or newest first
  - Video controls and keys; avatars and banners full size
  - Describe a picture to find it (Claude, with your own key)
- **Reverse:** A GIF played backwards, or forwards then back.
- **PetPet:** A petting-hand GIF of someone's avatar or a picture.
- **TomaTomato:** Tomatoes thrown at someone's avatar or a picture.
- **Bonk:** A wooden mallet bonks someone's avatar or a picture.
- **Slap:** A giant backhand slap for someone's avatar or a picture.
- **Jail:** Prison bars slam down over someone's avatar or a picture.
- **Party:** Someone's avatar or a picture bounces through every colour with confetti.
- **Speech Bubble:** The speech-bubble meme: a see-through bubble cut out of a picture.
- **Triggered:** Someone's avatar or a picture shakes over a red TRIGGERED bar.
- **Spin:** Someone's avatar or a picture, cut round, spins in a loop.
- **Wanted:** An old wanted poster with someone's avatar or a picture.
- **RIP:** Someone's avatar or a picture on a gravestone.

### Emoji and stickers

- **Emoji:** Every server's emoji in one picker.
  - Every server on one rail, favourites with folders, used lately
  - Search over all your servers
  - Add an emoji to a server you manage, with a name check and the slots left
- **Stickers:** Every server's stickers in one picker.
  - Favourites with folders, search over all your servers
  - Add a sticker to a server you manage
- **Emoji Downloader:** Save a server's emoji and stickers.
  - Right-click an emoji, a reaction or a sticker to save it
  - A whole server as one zip

### Chat

- **Chat Summary:** Claude sums up the chat since your last message.
  - Only you see it
  - From a message to now, in parts, or the last hours
  - The messages it reads go to Claude with your own key
- **Image Finder:** Describe a picture and Claude finds it in the channel.
  - Links to the messages it found
  - Small copies of the channel's pictures go to Claude with your own key
- **Auto Translate:** Messages in other languages, translated under them.
  - A person, a channel, or everything
  - Your own messages in someone's language before you send them
  - The message's text goes to Google Translate, no names
- **Messages:** Deleted and edited messages stay readable, for you only.
  - Deleted messages marked in the chat and in a list you can search
  - What an edited message said before; right-click to dismiss it
  - Links to posts are rewritten so their videos play
  - Not in the channels, servers or for the people you leave out

### People and voice

- **People:** Role colours, who reacted, member count, time zones.
  - Role colours on mentions, in voice channels and the reactions list
  - Small avatars of who reacted on each reaction
  - When you first saw someone, and the names they had
  - Someone's own time next to their messages
- **Voice:** Who is in your voice channel, and buttons for it.
  - Move, mute, deafen or disconnect people where you may
  - Move or mute everyone at once
  - Fake deafen, Don't move me
  - A log of who came and went, until you close Fluxer
- **Privacy:** Silent typing, clean links, clean pictures.
  - Others don't see “is typing…”
  - Tracking bits are taken out of links you send
  - Location, camera and dates are taken out of pictures before they upload; random file names
- **Audit Log:** A server's audit log you can read, search and export.
  - Who did what, when and why, with before and after
  - Filter by person, kind and date; save it as a file
  - Only on servers where you may see it

### Fluxer itself

- **Menus:** Hide, fold or rename right-click options.
  - Each line: Show, In More, Hidden, or your own name
  - Per menu: person, message, channel, server

A newer copy of a plugin comes only when you press **Check for updates**, and only if it is exactly the file in this repository's list (SHA-256). A browser wants one more switch for that and for your own plugins, **Allow user scripts** on the extension's page.

### Your own plugins

You can add plugins that you or others wrote: aG menu → **Plugin store** → **Your own plugins…** → **Add a plugin file…**. You see its name and its code first, and it starts switched off. Such a plugin can read what you see in Fluxer, act as you there and go online by itself, so add only what you trust. [PLUGINS.md](PLUGINS.md) (in English) shows how to make one.

## Good to know

- **Messages** keeps deleted and edited messages, for you only. Someone may have deleted something for a reason: treat it with care. You can leave out people, channels and servers.
- **Fix embeds** (off) changes links you send to X, Instagram, TikTok and similar into links of sites run by other people (such as fxtwitter.com), so that the video plays in the chat.
- Fluxer can change its site at any time; a plugin may then stop working until it is updated. Using add-ons is your own choice: check Fluxer's terms.

## Where it keeps things

In the desktop app: the file `settings.json` in `aGolden\aGoldenForFluxer` in your user folder. In a browser: the extension's own storage. It holds settings, favourites, kept messages, your own plugins and your keys. The keys aren't encrypted there, so anyone who can use your computer account or browser profile could read them.

**Settings → Back up and restore** puts everything except the keys in one file in your Downloads.

## What it sends over the internet

By itself, nothing. Each place below is switched off until you allow it, and you are asked once more:

| | | |
|---|---|---|
| **GIF sites** | GIPHY, Klipy, Imgur and Reddit get the words you search for (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Gets the text of the messages you have translated, without names (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Gets the messages or pictures you ask about, with your own key (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Plugin updates** | GitHub, only when you press Check for updates in the plugin store. | `raw.githubusercontent.com` |

What a plugin does in Fluxer (read a channel's pictures, open the audit log, move someone in voice, add an emoji) goes to the Fluxer server you are on, as you, when you ask for it or when an option you switched on needs it.

Your settings, favourites and keys stay on this computer. Nothing is sent to the maker, and there are no logs, ads or statistics.

<a id="check"></a>

## Checking it yourself

- **The code** is all here: `extension/` is exactly what you load, `desktop/` is what puts it into the desktop app, `store/` is what the plugin store reads.

- **Built by GitHub:** GitHub Actions makes every release from this code ([`build.yml`](.github/workflows/build.yml)); nothing is uploaded by hand. It also signs a record of it, which the [GitHub CLI](https://cli.github.com) checks:

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 and VirusTotal:** every release lists the file's SHA-256 and links its scan.

## Removing it

**Settings → Danger zone → Forget everything** empties what it keeps. Then, in the desktop app: quit Fluxer, double-click `Remove from Fluxer.cmd` and delete the `aGolden\aGoldenForFluxer` folder. In a browser: press **Remove** on the extensions page and delete the folder.

## Notes

- A hobby project, provided as is, without warranty.
- GIFs are made with [gifenc](https://github.com/mattdesl/gifenc) and zips with [fflate](https://github.com/101arrowz/fflate) (both MIT); their licences are in `extension/THIRD-PARTY.txt`.
- Found a bug? [Open an issue](../../issues/new/choose) (keep personal details out of it). A security problem? See [SECURITY.md](.github/SECURITY.md). In the aG menu: **Settings → Suggest or report a bug** opens this page.

## What changed

See [CHANGELOG.md](CHANGELOG.md) (in English).

## Licence

[MIT](LICENSE)
