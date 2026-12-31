<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Plug-ins voor Fluxer voor de desktopapp en voor je browser: een grotere GIF-kiezer, een mediaviewer, vertaling, samenvattingen van de chat, de emoji en stickers van al je servers op één plek, servergereedschap en leuke GIF's. Een gouden aG-knop naast het berichtvak opent het menu.

Gratis en open source. GitHub bouwt de download uit de code in deze repository, en dat kun je zelf controleren (zie [Zelf controleren](#check)).

**Alles staat uit tot jij het aanzet.** Niet gemaakt of ondersteund door Fluxer.

## Talen

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 talen: het menu, de plug-inwinkel en de instellingenpagina. De eigen schermen van de plug-ins zijn voorlopig in het Engels. Alles behalve Engels is met een AI vertaald, dus een regel kan wat stijf klinken: verbeteringen zijn welkom (open een issue).

## Speciale dank

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Voorbeeld

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Plug-inwinkel"></a><br><b>Plug-inwinkel</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Plug-ins"></a><br><b>Plug-ins</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="Eerste stappen"></a><br><b>Eerste stappen</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Instellingen"></a><br><b>Instellingen</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Start"></a><br><b>Start</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Waar het online mag"></a><br><b>Waar het online mag</b></td></tr>
</table>

<a id="install"></a>

## Installeren

Werkt in de **Fluxer-desktopapp op Windows** en in **Chrome, Edge, Brave, Opera en Vivaldi** op een computer (Chromium 120 of nieuwer). Eén download voor allebei. Niet in Firefox of de telefoonapp, en niet geprobeerd in de desktopapp op een Mac of Linux.

Download **`aGolden-for-Fluxer-….zip`** van de [nieuwste versie](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) en pak het uit in een map die je bewaart.

### In de Fluxer-desktopapp (Windows)

1. Sluit Fluxer af: klik met rechts op het pictogram naast de klok en kies Afsluiten.
2. Dubbelklik op `Install in Fluxer.cmd` in die map. Windows vraagt misschien eerst iets, omdat het bestand van internet komt; het is gewone tekst, dus je kunt het eerst lezen.
3. Open of herlaad Fluxer en druk op de gouden aG-knop naast het berichtvak. Bij **Eerste stappen** kies je wat je wilt.

Een Fluxer-update haalt de plug-ins er weer uit. `Open Fluxer with plugins.cmd` zet ze terug en opent Fluxer: maak er een snelkoppeling naar en open Fluxer daarmee. Het staat in `aGolden\aGoldenForFluxer` in je gebruikersmap. Of zet **Plug-ins terugzetten na een Fluxer-update** aan in **Instellingen**, in het aG-menu. `Install in Fluxer.cmd` vraagt je dit één keer.

De eigen bestanden van Fluxer blijven zoals ze zijn: alleen `app.asar` heet anders zolang de plug-ins erin zitten.

### In de desktopapp met de hand, zonder de .cmd-bestanden (Windows)

1. Sluit Fluxer af: klik met rechts op het pictogram naast de klok en kies Afsluiten.
2. Maak de map `aGolden\aGoldenForFluxer` in je gebruikersmap en kopieer alles uit de uitgepakte map erin.
3. Plak `%LOCALAPPDATA%\fluxer_desktop\current\resources` in de adresbalk van Verkenner en kopieer de map `app` uit de map `desktop` van de download naar de map die opengaat. Staat er al een map `app`, stop dan: een andere add-on gebruikt die.
4. Hernoem in diezelfde map het bestand `app.asar` naar `_app.asar` en de map `app.asar.unpacked` naar `_app.asar.unpacked`.
5. Open of herlaad Fluxer en druk op de gouden aG-knop naast het berichtvak. Bij **Eerste stappen** kies je wat je wilt.

Na een Fluxer-update: sluit Fluxer af en doe stap 3 en 4 opnieuw. De plug-ins er met de hand uithalen: sluit Fluxer af, verwijder die map `app` en geef `_app.asar` en `_app.asar.unpacked` hun oude naam terug.

### In een browser

1. Open `chrome://extensions` (Edge: `edge://extensions`) en zet de **Ontwikkelaarsmodus** aan.
2. Druk op **Uitgepakte extensie laden** en kies de map met `manifest.json` erin.
3. Open of herlaad Fluxer en druk op de gouden aG-knop naast het berichtvak. Bij **Eerste stappen** kies je wat je wilt.

Het werkt op fluxer.com. Voor je eigen Fluxer-server: klik met rechts op het pictogram van de extensie → Opties → **Je eigen server toevoegen**; je browser vraagt het eerst.

Bijwerken: doe hetzelfde met de nieuwe versie (in een browser: pak die uit in dezelfde map en druk op ⟳ op de extensiepagina). Je instellingen blijven.

## De plug-ins

Er zijn 26 plug-ins in de winkel in het menu. Ze komen met de download mee, dus er een toevoegen vraagt geen internet, en elke begint met zijn opties uit.

### Afbeeldingen en gifs

- **GIF Picker:** Een grotere gifkiezer.
  - Fluxers eigen gifs, GIPHY, Klipy, Imgur en Reddit, één rij per site (GIPHY, Klipy en Imgur met je eigen gratis sleutel)
  - Favorieten met mappen, zoveel je wilt; maak een kopie en zet ze terug
  - Onlangs verstuurd, een schuif voor de grootte, een veiligheidsniveau
  - Beschrijf de gif die je wilt (Claude, met je eigen sleutel)
- **Media Viewer:** Elke afbeelding, gif, video en elk bestand van een kanaal of server in één raster.
  - Filter op soort, persoon of woorden; oudste of nieuwste eerst
  - Videobediening en toetsen; avatars en banners op volle grootte
  - Beschrijf een afbeelding om die te vinden (Claude, met je eigen sleutel)
- **Reverse:** Een gif achterstevoren, of vooruit en dan terug.
- **PetPet:** Een gif van een hand die iemands avatar of een afbeelding aait.
- **TomaTomato:** Tomaten gegooid naar iemands avatar of een afbeelding.
- **Bonk:** Een houten hamer mept op iemands avatar of een afbeelding.
- **Slap:** Een reusachtige klap met de rug van de hand voor iemands avatar of een afbeelding.
- **Jail:** Tralies vallen voor iemands avatar of een afbeelding.
- **Party:** Iemands avatar of een afbeelding stuitert door alle kleuren met confetti.
- **Speech Bubble:** De spraakballonmeme: een doorzichtige ballon uit een afbeelding geknipt.
- **Triggered:** Iemands avatar of een afbeelding trilt boven een rode TRIGGERED-balk.
- **Spin:** Iemands avatar of een afbeelding, rond uitgeknipt, blijft draaien.
- **Wanted:** Een oud opsporingsaffiche met iemands avatar of een afbeelding.
- **RIP:** Iemands avatar of een afbeelding op een grafsteen.

### Emoji en stickers

- **Emoji:** De emoji van elke server in één kiezer.
  - Elke server op één balk, favorieten met mappen, laatst gebruikt
  - Zoeken in al je servers
  - Voeg een emoji toe aan een server die je beheert, met controle van de naam en vrije plekken
- **Stickers:** De stickers van elke server in één kiezer.
  - Favorieten met mappen, zoeken in al je servers
  - Voeg een sticker toe aan een server die je beheert
- **Emoji Downloader:** Bewaar de emoji en stickers van een server.
  - Klik met rechts op een emoji, reactie of sticker om die te bewaren
  - Een hele server als één zip

### Chat

- **Chat Summary:** Claude vat de chat samen sinds je laatste bericht.
  - Alleen jij ziet het
  - Van een bericht tot nu, in delen, of de laatste uren
  - De gelezen berichten gaan met je eigen sleutel naar Claude
- **Image Finder:** Beschrijf een afbeelding en Claude vindt die in het kanaal.
  - Links naar de gevonden berichten
  - Kleine kopieën van de afbeeldingen in het kanaal gaan met je eigen sleutel naar Claude
- **Auto Translate:** Berichten in andere talen, eronder vertaald.
  - Een persoon, een kanaal of alles
  - Je eigen berichten in iemands taal voordat je ze stuurt
  - De tekst van het bericht gaat naar Google Translate, zonder namen
- **Messages:** Verwijderde en bewerkte berichten blijven leesbaar, alleen voor jou.
  - Verwijderde berichten gemarkeerd in de chat en in een doorzoekbare lijst
  - Wat een bewerkt bericht eerst zei; klik met rechts om het weg te halen
  - Links naar posts worden herschreven zodat hun video's afspelen
  - Niet in de kanalen, servers of bij de mensen die je weglaat

### Mensen en spraak

- **People:** Rolkleuren, wie reageerde, aantal leden, tijdzones.
  - Rolkleuren bij vermeldingen, in spraakkanalen en in de reactielijst
  - Kleine avatars bij elke reactie: wie reageerde
  - Wanneer je iemand voor het eerst zag, en de namen die diegene had
  - Iemands eigen tijd naast de berichten
- **Voice:** Wie er in je spraakkanaal zit, met knoppen ervoor.
  - Verplaats, demp, maak doof of verbreek mensen waar dat mag
  - Verplaats of demp iedereen tegelijk
  - Nepdoof, Verplaats mij niet
  - Een logboek van wie kwam en ging, tot je Fluxer sluit
- **Privacy:** Stil typen, schone links, schone afbeeldingen.
  - Anderen zien niet ‘is aan het typen…’
  - Volgstukjes gaan uit de links die je stuurt
  - Plaats, camera en datums gaan uit afbeeldingen voor het uploaden; willekeurige bestandsnamen
- **Audit Log:** Het auditlogboek van een server om te lezen, doorzoeken en exporteren.
  - Wie wat deed, wanneer en waarom, met voor en na
  - Filter op persoon, soort en datum; bewaar het als bestand
  - Alleen op servers waar je het mag zien

### Fluxer zelf

- **Menus:** Verberg, vouw in of hernoem opties van de rechtermuisknop.
  - Elke regel: Tonen, In Meer, Verborgen of je eigen naam
  - Per menu: persoon, bericht, kanaal, server

Een nieuwere kopie van een plug-in komt alleen als je op **Zoeken naar updates** drukt, en alleen als het precies het bestand uit de lijst van deze repository is (SHA-256). Een browser wil daarvoor en voor je eigen plug-ins nog één schakelaar, **Gebruikersscripts toestaan** (Allow user scripts) op de pagina van de extensie.

### Je eigen plug-ins

Je kunt plug-ins toevoegen die jij of anderen schreven: aG-menu → **Plug-inwinkel** → **Je eigen plug-ins…** → **Plug-inbestand toevoegen…**. Je ziet eerst de naam en de code, en hij begint uitgeschakeld. Zo’n plug-in kan lezen wat je in Fluxer ziet, daar namens jou handelen en zelf online gaan, dus voeg alleen toe wat je vertrouwt. [PLUGINS.md](PLUGINS.md) (in het Engels) laat zien hoe je er een maakt.

## Goed om te weten

- **Messages** bewaart verwijderde en bewerkte berichten, alleen voor jou. Misschien heeft iemand iets met een reden verwijderd: ga er netjes mee om. Je kunt personen, kanalen en servers uitsluiten.
- **Voorbeelden herstellen** (uit) verandert links die je stuurt naar X, Instagram, TikTok en dergelijke in links van sites van andere mensen (zoals fxtwitter.com), zodat de video in de chat speelt.
- Fluxer kan zijn site altijd veranderen; een plug-in kan dan stoppen met werken tot hij is bijgewerkt. Add-ons gebruiken is je eigen keuze: bekijk de voorwaarden van Fluxer.

## Waar het dingen bewaart

In de desktopapp: het bestand `settings.json` in `aGolden\aGoldenForFluxer` in je gebruikersmap. In een browser: de eigen opslag van de extensie. Daarin staan instellingen, favorieten, bewaarde berichten, je eigen plug-ins en je sleutels. De sleutels zijn daar niet versleuteld, dus wie je computeraccount of browserprofiel kan gebruiken, zou ze kunnen lezen.

**Instellingen → Kopie maken en terugzetten** zet alles behalve de sleutels in één bestand in je Downloads.

## Wat het via internet verstuurt

Uit zichzelf niets. Elke plek hieronder staat uit tot je die toestaat, en het wordt je nog een keer gevraagd:

| | | |
|---|---|---|
| **Gifsites** | GIPHY, Klipy, Imgur en Reddit krijgen je zoekwoorden (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Krijgt de tekst van de berichten die je laat vertalen, zonder namen (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Krijgt de berichten of afbeeldingen waarover je iets vraagt, met je eigen sleutel (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Updates van plug-ins** | GitHub, alleen als je in de winkel op Zoeken naar updates drukt. | `raw.githubusercontent.com` |

Wat een plug-in in Fluxer doet (de afbeeldingen van een kanaal lezen, het auditlogboek openen, iemand in spraak verplaatsen, een emoji toevoegen) gaat namens jou naar de Fluxer-server waar je op zit, als je erom vraagt of als een optie die je aanzette het nodig heeft.

Je instellingen, favorieten en sleutels blijven op deze computer. Er gaat niets naar de maker en er zijn geen logboeken, advertenties of statistieken.

<a id="check"></a>

## Zelf controleren

- **De code** staat hier helemaal: `extension/` is precies wat je laadt, `desktop/` zet het in de desktopapp, `store/` is wat de plug-inwinkel leest.

- **Gebouwd door GitHub:** GitHub Actions maakt elke versie uit deze code ([`build.yml`](.github/workflows/build.yml)); niets wordt met de hand geüpload. Het ondertekent ook een bewijs, dat de [GitHub CLI](https://cli.github.com) controleert:

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 en VirusTotal:** elke versie noemt de SHA-256 van het bestand en linkt naar de scan.

## Het verwijderen

**Instellingen → Gevarenzone → Alles vergeten** maakt leeg wat het bewaart. Daarna, in de desktopapp: sluit Fluxer af, dubbelklik op `Remove from Fluxer.cmd` en verwijder de map `aGolden\aGoldenForFluxer`. In een browser: druk op **Verwijderen** op de extensiepagina en verwijder de map.

## Opmerkingen

- Een hobbyproject, zoals het is, zonder garantie.
- GIF's worden gemaakt met [gifenc](https://github.com/mattdesl/gifenc) en zips met [fflate](https://github.com/101arrowz/fflate) (allebei MIT); de licenties staan in `extension/THIRD-PARTY.txt`.
- Een fout gevonden? [Open een issue](../../issues/new/choose) (zonder persoonlijke gegevens). Een beveiligingsprobleem? Zie [SECURITY.md](.github/SECURITY.md). In het aG-menu opent **Instellingen → Idee voorstellen of bug melden** deze pagina.

## Wat er veranderd is

Zie [CHANGELOG.md](CHANGELOG.md) (in het Engels).

## Licentie

[MIT](LICENSE)
