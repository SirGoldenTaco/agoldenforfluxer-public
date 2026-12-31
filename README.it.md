<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Plugin per Fluxer per la sua app desktop e per il tuo browser: un selettore di GIF più grande, un visualizzatore di contenuti, traduzione, riassunti della chat, le emoji e gli sticker di tutti i tuoi server in un solo posto, strumenti per i server e GIF divertenti. Un pulsante dorato aG accanto alla casella del messaggio apre il menu.

Gratuito e open source. GitHub crea il download dal codice di questo repository, e puoi controllarlo tu stesso (vedi [Verificalo tu stesso](#check)).

**Tutto è spento finché non lo accendi.** Non è fatto né approvato da Fluxer.

## Lingue

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 lingue: il menu, il negozio dei plugin e la pagina delle impostazioni. Le schermate proprie dei plugin per ora sono in inglese. Tutto tranne l'inglese è stato tradotto con un'IA, quindi una riga può suonare un po' rigida: le correzioni sono benvenute (apri una segnalazione).

## Ringraziamenti speciali

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Anteprima

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Negozio dei plugin"></a><br><b>Negozio dei plugin</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Plugin"></a><br><b>Plugin</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="Primi passi"></a><br><b>Primi passi</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Impostazioni"></a><br><b>Impostazioni</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Home"></a><br><b>Home</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Dove può andare online"></a><br><b>Dove può andare online</b></td></tr>
</table>

<a id="install"></a>

## Installare

Funziona nell'**app desktop di Fluxer su Windows** e in **Chrome, Edge, Brave, Opera e Vivaldi** su un computer (Chromium 120 o più recente). Un solo download per entrambi. Non in Firefox né nell'app per telefono, e non provato nell'app desktop su Mac o Linux.

Scarica **`aGolden-for-Fluxer-….zip`** dall'[ultima versione](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) ed estrailo in una cartella che terrai.

### Nell'app desktop di Fluxer (Windows)

1. Chiudi Fluxer: clic destro sulla sua icona vicino all'orologio e scegli Esci.
2. Fai doppio clic su `Install in Fluxer.cmd` in quella cartella. Windows potrebbe chiedere prima, perché il file viene da internet; è testo semplice, quindi puoi leggerlo prima di avviarlo.
3. Apri o ricarica Fluxer e premi il pulsante dorato aG accanto alla casella del messaggio. **Primi passi** ti fa scegliere quello che vuoi.

Un aggiornamento di Fluxer toglie di nuovo i plugin. `Open Fluxer with plugins.cmd` li rimette e apre Fluxer: crea un collegamento e apri Fluxer con quello. Si trova in `aGolden\aGoldenForFluxer`, nella tua cartella utente. Oppure attiva **Rimetti i plugin dopo un aggiornamento di Fluxer** in **Impostazioni**, nel menu aG. `Install in Fluxer.cmd` te lo chiede una volta.

I file di Fluxer restano come sono: solo `app.asar` ha un altro nome finché i plugin sono dentro.

### Nell'app desktop a mano, senza i file .cmd (Windows)

1. Chiudi Fluxer: clic destro sulla sua icona vicino all'orologio e scegli Esci.
2. Crea la cartella `aGolden\aGoldenForFluxer` nella tua cartella utente e copiaci dentro tutto ciò che c'è nella cartella estratta.
3. Incolla `%LOCALAPPDATA%\fluxer_desktop\current\resources` nella barra degli indirizzi di Esplora file e copia la cartella `app`, che è nella cartella `desktop` del download, nella cartella che si apre. Se c'è già una cartella `app`, fermati: la usa un altro componente aggiuntivo.
4. In quella stessa cartella, rinomina il file `app.asar` in `_app.asar` e la cartella `app.asar.unpacked` in `_app.asar.unpacked`.
5. Apri o ricarica Fluxer e premi il pulsante dorato aG accanto alla casella del messaggio. **Primi passi** ti fa scegliere quello che vuoi.

Dopo un aggiornamento di Fluxer, chiudi Fluxer e ripeti i passaggi 3 e 4. Per togliere i plugin a mano: chiudi Fluxer, elimina quella cartella `app` e ridai a `_app.asar` e `_app.asar.unpacked` i loro vecchi nomi.

### In un browser

1. Apri `chrome://extensions` (Edge: `edge://extensions`) e attiva la **Modalità sviluppatore**.
2. Premi **Carica estensione non pacchettizzata** e scegli la cartella che contiene `manifest.json`.
3. Apri o ricarica Fluxer e premi il pulsante dorato aG accanto alla casella del messaggio. **Primi passi** ti fa scegliere quello che vuoi.

Funziona su fluxer.com. Per il tuo server Fluxer: clic destro sull'icona dell'estensione → Opzioni → **Aggiungi il tuo server**; il browser chiede prima.

Per aggiornare: fai lo stesso con la nuova versione (in un browser: estraila nella stessa cartella e premi ⟳ nella pagina delle estensioni). Le tue impostazioni restano.

## I plugin

26 plugin sono nel negozio, dentro il menu. Arrivano con il download, quindi aggiungerne uno non richiede internet, e ognuno parte con le opzioni spente.

### Immagini e GIF

- **GIF Picker:** Un selettore di GIF più grande.
  - Le GIF di Fluxer, GIPHY, Klipy, Imgur e Reddit, una riga per sito (GIPHY, Klipy e Imgur con la tua chiave gratuita)
  - Preferiti con cartelle, quanti ne vuoi; copia e ripristino
  - Inviate di recente, cursore della dimensione, livello di sicurezza dei contenuti
  - Descrivi la GIF che vuoi (Claude, con la tua chiave)
- **Media Viewer:** Tutte le immagini, GIF, video e file di un canale o server in una griglia.
  - Filtra per tipo, persona o parole; prima i più vecchi o i più recenti
  - Comandi e tasti video; avatar e banner a grandezza piena
  - Descrivi un'immagine per trovarla (Claude, con la tua chiave)
- **Reverse:** Una GIF al contrario, o in avanti e poi indietro.
- **PetPet:** Una GIF di una mano che accarezza l'avatar di qualcuno o un'immagine.
- **TomaTomato:** Pomodori lanciati sull'avatar di qualcuno o su un'immagine.
- **Bonk:** Un martello di legno colpisce l'avatar di qualcuno o un'immagine.
- **Slap:** Un gigantesco manrovescio per l'avatar di qualcuno o un'immagine.
- **Jail:** Sbarre di prigione calano sull'avatar di qualcuno o su un'immagine.
- **Party:** L'avatar di qualcuno o un'immagine rimbalza in tutti i colori, con coriandoli.
- **Speech Bubble:** Il meme del fumetto: una nuvoletta trasparente ritagliata da un'immagine.
- **Triggered:** L'avatar di qualcuno o un'immagine trema su una barra rossa TRIGGERED.
- **Spin:** L'avatar di qualcuno o un'immagine, ritagliato in tondo, gira in continuo.
- **Wanted:** Un vecchio manifesto da ricercato con l'avatar di qualcuno o un'immagine.
- **RIP:** L'avatar di qualcuno o un'immagine su una lapide.

### Emoji e adesivi

- **Emoji:** Le emoji di tutti i server in un solo selettore.
  - Tutti i server in una barra, preferiti con cartelle, usate di recente
  - Ricerca in tutti i tuoi server
  - Aggiungi un'emoji a un server che gestisci, con controllo del nome e posti liberi
- **Stickers:** Gli adesivi di tutti i server in un solo selettore.
  - Preferiti con cartelle, ricerca in tutti i tuoi server
  - Aggiungi un adesivo a un server che gestisci
- **Emoji Downloader:** Salva le emoji e gli adesivi di un server.
  - Clic destro su un'emoji, una reazione o un adesivo per salvarlo
  - Un intero server in un solo zip

### Chat

- **Chat Summary:** Claude riassume la chat dal tuo ultimo messaggio.
  - Lo vedi solo tu
  - Da un messaggio a ora, a parti, oppure le ultime ore
  - I messaggi letti vanno a Claude con la tua chiave
- **Image Finder:** Descrivi un'immagine e Claude la trova nel canale.
  - Link ai messaggi trovati
  - Piccole copie delle immagini del canale vanno a Claude con la tua chiave
- **Auto Translate:** Messaggi in altre lingue, tradotti lì sotto.
  - Una persona, un canale o tutto
  - I tuoi messaggi nella lingua di qualcuno prima di inviarli
  - Il testo del messaggio va a Google Traduttore, senza nomi
- **Messages:** I messaggi eliminati e modificati restano leggibili, solo per te.
  - Messaggi eliminati segnati nella chat e in un elenco con ricerca
  - Che cosa diceva prima un messaggio modificato; clic destro per toglierlo
  - I link ai post vengono riscritti perché i loro video si vedano
  - Non nei canali, nei server o per le persone che escludi

### Persone e voce

- **People:** Colori dei ruoli, chi ha reagito, numero di membri, fusi orari.
  - Colori dei ruoli nelle menzioni, nei canali vocali e nell'elenco delle reazioni
  - Piccoli avatar di chi ha reagito, su ogni reazione
  - Quando hai visto qualcuno la prima volta e i nomi che ha avuto
  - L'ora locale di qualcuno accanto ai suoi messaggi
- **Voice:** Chi c'è nel tuo canale vocale, con i pulsanti per gestirlo.
  - Sposta, silenzia, assorda o disconnetti le persone dove puoi
  - Sposta o silenzia tutti in una volta
  - Finto sordo, Non spostarmi
  - Un registro di chi è entrato e uscito, finché non chiudi Fluxer
- **Privacy:** Scrittura silenziosa, link puliti, immagini pulite.
  - Gli altri non vedono «sta scrivendo…»
  - Le parti di tracciamento vengono tolte dai link che invii
  - Luogo, fotocamera e date vengono tolti dalle immagini prima del caricamento; nomi file casuali
- **Audit Log:** Il registro di controllo di un server da leggere, cercare ed esportare.
  - Chi ha fatto cosa, quando e perché, con prima e dopo
  - Filtra per persona, tipo e data; salvalo in un file
  - Solo nei server dove puoi vederlo

### Fluxer

- **Menus:** Nascondi, raggruppa o rinomina le opzioni del clic destro.
  - Ogni riga: Mostra, In Altro, Nascosta o un nome tuo
  - Per menu: persona, messaggio, canale, server

Una copia più nuova di un plugin arriva solo quando premi **Cerca aggiornamenti**, e solo se è esattamente il file nell'elenco di questo repository (SHA-256). Un browser vuole per questo, e per i tuoi plugin, un interruttore in più, **Consenti script utente** (Allow user scripts) nella pagina dell'estensione.

### I tuoi plugin

Puoi aggiungere plugin scritti da te o da altri: menu aG → **Negozio dei plugin** → **I tuoi plugin…** → **Aggiungi un file di plugin…**. Prima vedi il nome e il codice, e parte spento. Un plugin così può leggere ciò che vedi in Fluxer, agire lì a tuo nome e andare online da solo, quindi aggiungi solo ciò di cui ti fidi. [PLUGINS.md](PLUGINS.md) (in inglese) mostra come crearne uno.

## Da sapere

- **Messages** conserva i messaggi eliminati e modificati, solo per te. Qualcuno può averli eliminati per un motivo: trattali con cura. Puoi escludere persone, canali e server.
- **Ripara le anteprime** (spento) cambia i link che invii di X, Instagram, TikTok e simili in link di siti gestiti da altre persone (come fxtwitter.com), così il video si vede nella chat.
- Fluxer può cambiare il suo sito in qualsiasi momento; un plugin può smettere di funzionare finché non viene aggiornato. Usare componenti aggiuntivi è una tua scelta: leggi i termini di Fluxer.

## Dove conserva i dati

Nell'app desktop: il file `settings.json` in `aGolden\aGoldenForFluxer`, nella tua cartella utente. In un browser: lo spazio proprio dell'estensione. Contiene impostazioni, preferiti, messaggi conservati, i tuoi plugin e le tue chiavi. Le chiavi lì non sono cifrate, quindi chi può usare il tuo account del computer o il tuo profilo del browser potrebbe leggerle.

**Impostazioni → Copia e ripristino** mette tutto tranne le chiavi in un unico file nei tuoi Download.

## Cosa invia su internet

Da solo, niente. Ogni posto qui sotto è spento finché non lo permetti, e ti viene chiesto ancora una volta:

| | | |
|---|---|---|
| **Siti di GIF** | GIPHY, Klipy, Imgur e Reddit ricevono le parole che cerchi (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Riceve il testo dei messaggi che fai tradurre, senza nomi (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Riceve i messaggi o le immagini su cui chiedi, con la tua chiave (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Aggiornamenti dei plugin** | GitHub, solo quando premi Cerca aggiornamenti nel negozio dei plugin. | `raw.githubusercontent.com` |

Quello che un plugin fa in Fluxer (leggere le immagini di un canale, aprire il registro di controllo, spostare qualcuno in vocale, aggiungere un'emoji) va al server Fluxer in cui sei, a tuo nome, quando lo chiedi o quando serve a un'opzione che hai acceso.

Impostazioni, preferiti e chiavi restano su questo computer. Nulla viene inviato all'autore e non ci sono registri, pubblicità o statistiche.

<a id="check"></a>

## Verificalo tu stesso

- **Il codice** è tutto qui: `extension/` è esattamente ciò che carichi, `desktop/` è ciò che lo mette nell'app desktop, `store/` è ciò che legge il negozio dei plugin.

- **Creato da GitHub:** GitHub Actions fa ogni versione da questo codice ([`build.yml`](.github/workflows/build.yml)); niente è caricato a mano. Ne firma anche una registrazione, che la [CLI di GitHub](https://cli.github.com) controlla:

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 e VirusTotal:** ogni versione riporta lo SHA-256 del file e il link alla sua scansione.

## Rimuoverlo

**Impostazioni → Zona pericolosa → Dimentica tutto** svuota ciò che conserva. Poi, nell'app desktop: chiudi Fluxer, fai doppio clic su `Remove from Fluxer.cmd` ed elimina la cartella `aGolden\aGoldenForFluxer`. In un browser: premi **Rimuovi** nella pagina delle estensioni ed elimina la cartella.

## Note

- Un progetto per hobby, così com'è, senza garanzia.
- Le GIF sono fatte con [gifenc](https://github.com/mattdesl/gifenc) e gli zip con [fflate](https://github.com/101arrowz/fflate) (entrambi MIT); le licenze sono in `extension/THIRD-PARTY.txt`.
- Trovato un errore? [Apri una segnalazione](../../issues/new/choose) (senza dati personali). Un problema di sicurezza? Vedi [SECURITY.md](.github/SECURITY.md). Nel menu aG, **Impostazioni → Suggerisci un'idea o segnala un bug** apre questa pagina.

## Cosa è cambiato

Vedi [CHANGELOG.md](CHANGELOG.md) (in inglese).

## Licenza

[MIT](LICENSE)
