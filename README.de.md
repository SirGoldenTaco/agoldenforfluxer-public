<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Plugins für Fluxer für die Desktop-App und für deinen Browser: eine größere GIF-Auswahl, ein Medienbetrachter, Übersetzung, Chat-Zusammenfassungen, die Emojis und Sticker aller deiner Server an einem Ort, Server-Werkzeuge und Spaß-GIFs. Ein goldener aG-Knopf neben dem Nachrichtenfeld öffnet das Menü.

Kostenlos und quelloffen. GitHub baut den Download aus dem Code in diesem Repository, und du kannst das selbst prüfen (siehe [Selbst prüfen](#check)).

**Alles ist aus, bis du es einschaltest.** Nicht von Fluxer gemacht oder unterstützt.

## Sprachen

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 Sprachen: das Menü, der Plugin-Store und die Einstellungsseite. Die eigenen Fenster der Plugins sind vorerst auf Englisch. Alles außer Englisch wurde mit einer KI übersetzt, eine Zeile kann also etwas steif klingen: Korrekturen sind willkommen (öffne ein Issue).

## Besonderer Dank

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Vorschau

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Plugin-Store"></a><br><b>Plugin-Store</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Plugins"></a><br><b>Plugins</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="Erste Schritte"></a><br><b>Erste Schritte</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Einstellungen"></a><br><b>Einstellungen</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Start"></a><br><b>Start</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Wohin es ins Internet darf"></a><br><b>Wohin es ins Internet darf</b></td></tr>
</table>

<a id="install"></a>

## Installieren

Läuft in der **Fluxer-Desktop-App unter Windows** und in **Chrome, Edge, Brave, Opera und Vivaldi** am Computer (Chromium 120 oder neuer). Ein Download für beides. Nicht in Firefox oder der Handy-App, und in der Desktop-App auf Mac oder Linux nicht ausprobiert.

Lade **`aGolden-for-Fluxer-….zip`** von der [neuesten Version](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) herunter und entpacke es in einen Ordner, den du behältst.

### In der Fluxer-Desktop-App (Windows)

1. Beende Fluxer: Rechtsklick auf sein Symbol neben der Uhr und Beenden wählen.
2. Doppelklicke `Install in Fluxer.cmd` in dem Ordner. Windows fragt vielleicht erst nach, weil die Datei aus dem Internet kommt; sie ist reiner Text, du kannst sie also vorher lesen.
3. Öffne Fluxer oder lade es neu und drücke den goldenen aG-Knopf neben dem Nachrichtenfeld. Unter **Erste Schritte** wählst du, was du möchtest.

Ein Fluxer-Update nimmt die Plugins wieder heraus. `Open Fluxer with plugins.cmd` setzt sie wieder ein und öffnet Fluxer: Lege eine Verknüpfung dazu an und starte Fluxer damit. Die Datei liegt in `aGolden\aGoldenForFluxer` in deinem Benutzerordner. Oder schalte im aG-Menü unter **Einstellungen** den Schalter **Plugins nach einem Fluxer-Update wieder einsetzen** ein. `Install in Fluxer.cmd` fragt dich einmal danach.

Fluxers eigene Dateien bleiben, wie sie sind: Nur `app.asar` heißt anders, solange die Plugins drin sind.

### In der Desktop-App von Hand, ohne die .cmd-Dateien (Windows)

1. Beende Fluxer: Rechtsklick auf sein Symbol neben der Uhr und Beenden wählen.
2. Lege in deinem Benutzerordner den Ordner `aGolden\aGoldenForFluxer` an und kopiere alles aus dem entpackten Ordner hinein.
3. Füge `%LOCALAPPDATA%\fluxer_desktop\current\resources` in die Adressleiste des Explorers ein und kopiere den Ordner `app` aus dem Ordner `desktop` des Downloads in den Ordner, der sich öffnet. Ist dort schon ein Ordner `app`, hör auf: Eine andere Erweiterung benutzt ihn.
4. Benenne im selben Ordner die Datei `app.asar` in `_app.asar` um und den Ordner `app.asar.unpacked` in `_app.asar.unpacked`.
5. Öffne Fluxer oder lade es neu und drücke den goldenen aG-Knopf neben dem Nachrichtenfeld. Unter **Erste Schritte** wählst du, was du möchtest.

Nach einem Fluxer-Update: Fluxer beenden und die Schritte 3 und 4 wiederholen. So nimmst du die Plugins von Hand heraus: Fluxer beenden, diesen Ordner `app` löschen und `_app.asar` und `_app.asar.unpacked` ihre alten Namen zurückgeben.

### In einem Browser

1. Öffne `chrome://extensions` (Edge: `edge://extensions`) und schalte den **Entwicklermodus** ein.
2. Drücke **Entpackte Erweiterung laden** und wähle den Ordner, in dem `manifest.json` liegt.
3. Öffne Fluxer oder lade es neu und drücke den goldenen aG-Knopf neben dem Nachrichtenfeld. Unter **Erste Schritte** wählst du, was du möchtest.

Es läuft auf fluxer.com. Für deinen eigenen Fluxer-Server: Rechtsklick auf das Symbol der Erweiterung → Optionen → **Eigenen Server hinzufügen**; dein Browser fragt vorher.

Zum Aktualisieren: Mach dasselbe mit der neuen Version (im Browser: in denselben Ordner entpacken und ⟳ auf der Erweiterungsseite drücken). Deine Einstellungen bleiben.

## Die Plugins

26 Plugins sind im Plugin-Store im Menü. Sie kommen mit dem Download, also braucht das Hinzufügen kein Internet, und jedes beginnt mit ausgeschalteten Optionen.

### Bilder und GIFs

- **GIF Picker:** Eine größere GIF-Auswahl.
  - Fluxers eigene GIFs, GIPHY, Klipy, Imgur und Reddit, eine Zeile pro Seite (GIPHY, Klipy und Imgur mit deinem eigenen kostenlosen Schlüssel)
  - Favoriten mit Ordnern, so viele du willst; sichern und wiederherstellen
  - Zuletzt gesendet, ein Größenregler, eine Sicherheitsstufe
  - Beschreibe das GIF, das du suchst (Claude, mit deinem eigenen Schlüssel)
- **Media Viewer:** Alle Bilder, GIFs, Videos und Dateien eines Kanals oder Servers in einem Raster.
  - Nach Art, Person oder Wörtern filtern; älteste oder neueste zuerst
  - Videosteuerung und Tasten; Avatare und Banner in voller Größe
  - Beschreibe ein Bild, um es zu finden (Claude, mit deinem eigenen Schlüssel)
- **Reverse:** Ein GIF rückwärts abgespielt, oder vorwärts und dann zurück.
- **PetPet:** Ein GIF mit einer Hand, die einen Avatar oder ein Bild streichelt.
- **TomaTomato:** Tomaten fliegen auf einen Avatar oder ein Bild.
- **Bonk:** Ein Holzhammer haut auf einen Avatar oder ein Bild.
- **Slap:** Eine riesige Rückhand-Ohrfeige für einen Avatar oder ein Bild.
- **Jail:** Gefängnisgitter knallen vor einen Avatar oder ein Bild.
- **Party:** Ein Avatar oder ein Bild hüpft durch alle Farben, mit Konfetti.
- **Speech Bubble:** Das Sprechblasen-Meme: eine durchsichtige Blase, aus einem Bild geschnitten.
- **Triggered:** Ein Avatar oder ein Bild zittert über einem roten TRIGGERED-Balken.
- **Spin:** Ein Avatar oder ein Bild, rund ausgeschnitten, dreht sich in Schleife.
- **Wanted:** Ein altes Fahndungsplakat mit einem Avatar oder einem Bild.
- **RIP:** Ein Avatar oder ein Bild auf einem Grabstein.

### Emojis und Sticker

- **Emoji:** Die Emojis aller Server in einer Auswahl.
  - Alle Server auf einer Leiste, Favoriten mit Ordnern, zuletzt benutzt
  - Suche über alle deine Server
  - Füge einem Server, den du verwaltest, ein Emoji hinzu, mit Namensprüfung und freien Plätzen
- **Stickers:** Die Sticker aller Server in einer Auswahl.
  - Favoriten mit Ordnern, Suche über alle deine Server
  - Füge einem Server, den du verwaltest, einen Sticker hinzu
- **Emoji Downloader:** Speichere die Emojis und Sticker eines Servers.
  - Rechtsklick auf ein Emoji, eine Reaktion oder einen Sticker, um es zu speichern
  - Ein ganzer Server als eine Zip-Datei

### Chat

- **Chat Summary:** Claude fasst den Chat seit deiner letzten Nachricht zusammen.
  - Nur du siehst es
  - Von einer Nachricht bis jetzt, in Teilen, oder die letzten Stunden
  - Die gelesenen Nachrichten gehen mit deinem eigenen Schlüssel an Claude
- **Image Finder:** Beschreibe ein Bild, und Claude findet es im Kanal.
  - Links zu den gefundenen Nachrichten
  - Kleine Kopien der Bilder des Kanals gehen mit deinem eigenen Schlüssel an Claude
- **Auto Translate:** Nachrichten in anderen Sprachen, darunter übersetzt.
  - Eine Person, ein Kanal oder alles
  - Deine eigenen Nachrichten in der Sprache des anderen, bevor du sie sendest
  - Der Text der Nachricht geht an Google Übersetzer, ohne Namen
- **Messages:** Gelöschte und bearbeitete Nachrichten bleiben lesbar, nur für dich.
  - Gelöschte Nachrichten im Chat markiert und in einer durchsuchbaren Liste
  - Was eine bearbeitete Nachricht vorher sagte; Rechtsklick zum Ausblenden
  - Links zu Beiträgen werden umgeschrieben, damit ihre Videos laufen
  - Nicht in Kanälen, Servern oder für Personen, die du ausnimmst

### Personen und Sprache

- **People:** Rollenfarben, wer reagiert hat, Mitgliederzahl, Zeitzonen.
  - Rollenfarben bei Erwähnungen, in Sprachkanälen und in der Reaktionsliste
  - Kleine Avatare an jeder Reaktion: wer reagiert hat
  - Wann du jemanden zum ersten Mal gesehen hast, und die früheren Namen
  - Die Ortszeit einer Person neben ihren Nachrichten
- **Voice:** Wer in deinem Sprachkanal ist, mit Knöpfen dafür.
  - Personen verschieben, stummschalten, taub schalten oder trennen, wo du es darfst
  - Alle auf einmal verschieben oder stummschalten
  - Schein-Taubschaltung, Nicht verschieben
  - Ein Protokoll, wer kam und ging, bis du Fluxer schließt
- **Privacy:** Stilles Tippen, saubere Links, saubere Bilder.
  - Andere sehen nicht „schreibt…“
  - Tracking-Teile werden aus Links entfernt, die du sendest
  - Ort, Kamera und Datum werden vor dem Hochladen aus Bildern entfernt; zufällige Dateinamen
- **Audit Log:** Das Audit-Log eines Servers zum Lesen, Durchsuchen und Exportieren.
  - Wer was wann und warum getan hat, mit Vorher und Nachher
  - Nach Person, Art und Datum filtern; als Datei speichern
  - Nur auf Servern, wo du es sehen darfst

### Fluxer selbst

- **Menus:** Rechtsklick-Optionen ausblenden, einklappen oder umbenennen.
  - Jede Zeile: Zeigen, Unter Mehr, Ausgeblendet oder dein eigener Name
  - Pro Menü: Person, Nachricht, Kanal, Server

Eine neuere Kopie eines Plugins kommt nur, wenn du **Nach Updates suchen** drückst, und nur, wenn sie genau die Datei aus der Liste dieses Repositorys ist (SHA-256). Ein Browser will dafür und für deine eigenen Plugins einen weiteren Schalter, **Nutzerskripts zulassen** (Allow user scripts) auf der Seite der Erweiterung.

### Deine eigenen Plugins

Du kannst Plugins hinzufügen, die du oder andere geschrieben haben: aG-Menü → **Plugin-Store** → **Deine eigenen Plugins…** → **Plugin-Datei hinzufügen…**. Du siehst zuerst den Namen und den Code, und es beginnt ausgeschaltet. So ein Plugin kann lesen, was du in Fluxer siehst, dort in deinem Namen handeln und selbst online gehen; füge also nur hinzu, was du vertraust. [PLUGINS.md](PLUGINS.md) (auf Englisch) zeigt, wie man eines macht.

## Gut zu wissen

- **Messages** behält gelöschte und bearbeitete Nachrichten, nur für dich. Vielleicht hat jemand etwas aus gutem Grund gelöscht: Geh achtsam damit um. Du kannst Personen, Kanäle und Server ausnehmen.
- **Vorschauen reparieren** (aus) macht aus Links, die du zu X, Instagram, TikTok und Ähnlichem sendest, Links von Seiten anderer Leute (etwa fxtwitter.com), damit das Video im Chat läuft.
- Fluxer kann seine Seite jederzeit ändern; ein Plugin kann dann ausfallen, bis es aktualisiert ist. Add-ons zu nutzen ist deine Entscheidung: Lies die Bedingungen von Fluxer.

## Wo es Dinge speichert

In der Desktop-App: die Datei `settings.json` in `aGolden\aGoldenForFluxer` in deinem Benutzerordner. In einem Browser: der eigene Speicher der Erweiterung. Darin sind Einstellungen, Favoriten, behaltene Nachrichten, deine eigenen Plugins und deine Schlüssel. Die Schlüssel sind dort nicht verschlüsselt; wer dein Computerkonto oder Browserprofil benutzen kann, könnte sie lesen.

**Einstellungen → Sichern und wiederherstellen** legt alles außer den Schlüsseln in eine Datei in deinen Downloads.

## Was es über das Internet sendet

Von selbst nichts. Jedes Ziel unten ist aus, bis du es erlaubst, und du wirst noch einmal gefragt:

| | | |
|---|---|---|
| **GIF-Seiten** | GIPHY, Klipy, Imgur und Reddit bekommen deine Suchwörter (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Bekommt den Text der Nachrichten, die du übersetzen lässt, ohne Namen (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Bekommt die Nachrichten oder Bilder, nach denen du fragst, mit deinem eigenen Schlüssel (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Plugin-Updates** | GitHub, nur wenn du im Plugin-Store auf Nach Updates suchen drückst. | `raw.githubusercontent.com` |

Was ein Plugin in Fluxer tut (Bilder eines Kanals lesen, das Audit-Log öffnen, jemanden im Sprachkanal verschieben, ein Emoji hinzufügen), geht in deinem Namen an den Fluxer-Server, auf dem du bist, wenn du es verlangst oder wenn eine eingeschaltete Option es braucht.

Deine Einstellungen, Favoriten und Schlüssel bleiben auf diesem Computer. Nichts geht an den Entwickler, und es gibt keine Protokolle, Werbung oder Statistiken.

<a id="check"></a>

## Selbst prüfen

- **Der Code** ist vollständig hier: `extension/` ist genau das, was du lädst, `desktop/` bringt es in die Desktop-App, `store/` ist, was der Plugin-Store liest.

- **Von GitHub gebaut:** GitHub Actions macht jede Version aus diesem Code ([`build.yml`](.github/workflows/build.yml)); nichts wird von Hand hochgeladen. Es signiert auch einen Nachweis, den die [GitHub CLI](https://cli.github.com) prüft:

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 und VirusTotal:** Jede Version nennt den SHA-256 der Datei und verlinkt ihren Scan.

## Entfernen

**Einstellungen → Gefahrenbereich → Alles vergessen** leert, was es speichert. Danach in der Desktop-App: Fluxer beenden, `Remove from Fluxer.cmd` doppelklicken und den Ordner `aGolden\aGoldenForFluxer` löschen. In einem Browser: **Entfernen** auf der Erweiterungsseite drücken und den Ordner löschen.

## Hinweise

- Ein Hobbyprojekt, so wie es ist, ohne Gewähr.
- GIFs werden mit [gifenc](https://github.com/mattdesl/gifenc) und Zips mit [fflate](https://github.com/101arrowz/fflate) gemacht (beide MIT); die Lizenzen stehen in `extension/THIRD-PARTY.txt`.
- Einen Fehler gefunden? [Öffne ein Issue](../../issues/new/choose) (ohne persönliche Angaben). Ein Sicherheitsproblem? Siehe [SECURITY.md](.github/SECURITY.md). Im aG-Menü öffnet **Einstellungen → Idee vorschlagen oder Fehler melden** diese Seite.

## Was sich geändert hat

Siehe [CHANGELOG.md](CHANGELOG.md) (auf Englisch).

## Lizenz

[MIT](LICENSE)
