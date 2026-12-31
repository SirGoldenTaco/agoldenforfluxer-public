# What changed in aGolden for Fluxer

Newest first. Each release on GitHub also lists the files changed since the one before.

## 1.2.1

- **New: Suggest or report a bug** in the aG menu → Settings. Two buttons open this project's page on GitHub in your browser, with the form ready. The plugins themselves send nothing: you see the text there and post it yourself.
- The last few lines of the aG menu that were still in English (Motion, two GIF Picker switches, two notes) are translated in all 14 languages.
- The build waits for the virus scans of its own files and prints their results, so anyone can read them in its log.

## 1.2.0

- **Fixed: stickers, GIFs and the fun commands in a forum post.** They were sent to the forum instead of the post, and Fluxer answered 404. In a thread beside its channel they could land in the channel. They now go to the post or thread you're writing in, by the message box you used last. If Fluxer refuses something, it is said once, in plain words.
- **New plugin: aGolden Slap.** A giant backhand slap for someone's avatar or a picture, as a GIF: `/slap`, a right-click, or its page in the aG menu. That makes 26 plugins.
- **New: Motion** in the aG menu → Settings → Looks: Full, Calm or Off. Buttons light up as the mouse comes near and the menu's pages slide. It is off until you pick one.
- Checked with all 26 plugins in the Fluxer desktop app of 28 December 2026.

## 1.1.1

- **Changed: the plugins staying in after a Fluxer update is now asked, once.** Fluxer updates often, and each update takes the plugins out. `Install in Fluxer.cmd` and `Open Fluxer with plugins.cmd` ask whether they should put themselves back from now on: Y or N. Until you answer Y it stays off. The switch in the aG menu → Settings is the same one.
- **Fixed: Fluxer could be opened while its update was still finishing.** `after-update.bat` now waits until Fluxer's update program is done, 40 seconds at most.
- Checked with all 25 plugins in the Fluxer desktop app of 28 December 2026.

## 1.1.0

- **New: the plugins go back in by themselves after a Fluxer update** (desktop app on Windows). Switch it on in the aG menu → Settings → Put the plugins back after a Fluxer update; it is off until you do. When Fluxer closes to update itself, `after-update.bat` waits until that is done, puts the plugins back and opens Fluxer again if you had pressed restart. It is plain text, nothing runs the rest of the time.
- **Fixed: Fluxer could fail to start on a slow connection.** The plugins could run a part of Fluxer before Fluxer itself had finished loading. They now wait until it is up.

## 1.0.1

- **New: a by-hand way into the Fluxer desktop app** (Windows), for anyone who would rather not run the `.cmd` files, or whose computer doesn't let them: copy two folders and give two things another name. The README shows each step, and how to take the plugins out by hand. `Remove from Fluxer.cmd` works after it too.
- **New: `How to install.html` in the download:** every step for the app, by hand and for a browser, and how to take it out, in 15 languages. It opens offline.

## 1.0.0

- **The first public version, for the Fluxer desktop app (Windows) and for your browser:** a gold aG button beside Fluxer's message box opens a menu with a plugin store of 25 plugins.
- **Pictures and GIFs:** GIF Picker, Media Viewer, and eleven makers of fun GIFs and pictures from an avatar or a picture (PetPet, TomaTomato, Bonk, Jail, Party, Speech Bubble, Triggered, Spin, Wanted, RIP, Reverse).
- **Emoji and stickers:** every server's in one picker each, and Emoji Downloader.
- **Chat:** Chat Summary, Image Finder, Auto Translate, Messages.
- **People and voice:** People, Voice, Privacy, Audit Log.
- **Fluxer itself:** Menus.
- **Your own plugins:** add a plugin file you or someone else wrote; you see its code first. An example to start from is in the menu, and [PLUGINS.md](PLUGINS.md) shows how to make one.
- **15 languages** for the menu, the store, the settings page and the setup. The plugins' own screens are in English for now.

Everything is off until you switch it on, and nothing goes online until you allow it, site by site.
