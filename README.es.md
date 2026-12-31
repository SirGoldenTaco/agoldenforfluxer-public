<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Plugins para Fluxer para su aplicación de escritorio y para tu navegador: un selector de GIF más grande, un visor de medios, traducción, resúmenes del chat, los emojis y stickers de todos tus servidores en un solo lugar, herramientas de servidor y GIF divertidos. Un botón dorado aG junto al cuadro de mensaje abre el menú.

Gratis y de código abierto. GitHub crea la descarga a partir del código de este repositorio, y puedes comprobarlo tú mismo (ver [Compruébalo tú mismo](#check)).

**Todo está desactivado hasta que lo actives.** No está hecho ni respaldado por Fluxer.

## Idiomas

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 idiomas: el menú, la tienda de plugins y la página de ajustes. Las pantallas propias de los plugins están en inglés por ahora. Todo menos el inglés se tradujo con una IA, así que alguna línea puede sonar algo rígida: se agradecen correcciones (abre una incidencia).

## Agradecimientos especiales

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Vista previa

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Tienda de plugins"></a><br><b>Tienda de plugins</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Plugins"></a><br><b>Plugins</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="Primeros pasos"></a><br><b>Primeros pasos</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Ajustes"></a><br><b>Ajustes</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Inicio"></a><br><b>Inicio</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Adónde puede conectarse"></a><br><b>Adónde puede conectarse</b></td></tr>
</table>

<a id="install"></a>

## Instalar

Funciona en la **aplicación de escritorio de Fluxer en Windows** y en **Chrome, Edge, Brave, Opera y Vivaldi** en un ordenador (Chromium 120 o posterior). Es una sola descarga para ambos. No en Firefox ni en la aplicación de móvil, y sin probar en la de escritorio en Mac o Linux.

Descarga **`aGolden-for-Fluxer-….zip`** de la [última versión](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) y descomprímelo en una carpeta que vayas a conservar.

### En la aplicación de escritorio de Fluxer (Windows)

1. Cierra Fluxer: clic derecho en su icono junto al reloj y elige Salir.
2. Haz doble clic en `Install in Fluxer.cmd` en esa carpeta. Puede que Windows pregunte antes, porque el archivo viene de internet; es texto simple, así que puedes leerlo antes de ejecutarlo.
3. Abre o recarga Fluxer y pulsa el botón dorado aG junto al cuadro de mensaje. **Primeros pasos** te deja elegir lo que quieres.

Una actualización de Fluxer vuelve a quitar los plugins. `Open Fluxer with plugins.cmd` los pone otra vez y abre Fluxer: crea un acceso directo y abre Fluxer con él. Está en `aGolden\aGoldenForFluxer`, en tu carpeta de usuario. O activa **Volver a poner los plugins tras una actualización de Fluxer** en **Ajustes**, en el menú aG. `Install in Fluxer.cmd` te lo pregunta una vez.

Los archivos de Fluxer se quedan como están: solo `app.asar` tiene otro nombre mientras los plugins están puestos.

### En la aplicación de escritorio a mano, sin los archivos .cmd (Windows)

1. Cierra Fluxer: clic derecho en su icono junto al reloj y elige Salir.
2. Crea la carpeta `aGolden\aGoldenForFluxer` en tu carpeta de usuario y copia dentro todo lo que hay en la carpeta descomprimida.
3. Pega `%LOCALAPPDATA%\fluxer_desktop\current\resources` en la barra de direcciones del Explorador de archivos y copia la carpeta `app`, que está en la carpeta `desktop` de la descarga, en la carpeta que se abre. Si ya hay una carpeta `app`, no sigas: la usa otro complemento.
4. En esa misma carpeta, cambia el nombre del archivo `app.asar` a `_app.asar` y el de la carpeta `app.asar.unpacked` a `_app.asar.unpacked`.
5. Abre o recarga Fluxer y pulsa el botón dorado aG junto al cuadro de mensaje. **Primeros pasos** te deja elegir lo que quieres.

Después de una actualización de Fluxer, ciérralo y repite los pasos 3 y 4. Para quitar los plugins a mano: cierra Fluxer, borra esa carpeta `app` y devuelve a `_app.asar` y `_app.asar.unpacked` sus nombres de antes.

### En un navegador

1. Abre `chrome://extensions` (Edge: `edge://extensions`) y activa el **Modo de desarrollador**.
2. Pulsa **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
3. Abre o recarga Fluxer y pulsa el botón dorado aG junto al cuadro de mensaje. **Primeros pasos** te deja elegir lo que quieres.

Funciona en fluxer.com. Para tu propio servidor de Fluxer: clic derecho en el icono de la extensión → Opciones → **Añadir tu propio servidor**; tu navegador pregunta antes.

Para actualizar: haz lo mismo con la nueva versión (en un navegador: descomprímela en la misma carpeta y pulsa ⟳ en la página de extensiones). Tus ajustes se quedan.

## Los plugins

Hay 26 plugins en la tienda, dentro del menú. Vienen con la descarga, así que añadir uno no necesita internet, y cada uno empieza con sus opciones desactivadas.

### Imágenes y GIF

- **GIF Picker:** Un selector de GIF más grande.
  - Los GIF de Fluxer, GIPHY, Klipy, Imgur y Reddit, una fila por sitio (GIPHY, Klipy e Imgur con tu propia clave gratuita)
  - Favoritos con carpetas, tantos como quieras; haz copia y restáuralos
  - Enviados hace poco, control de tamaño, nivel de seguridad del contenido
  - Describe el GIF que quieres (Claude, con tu propia clave)
- **Media Viewer:** Todas las imágenes, GIF, vídeos y archivos de un canal o servidor en una cuadrícula.
  - Filtra por tipo, persona o palabras; primero lo más antiguo o lo más nuevo
  - Controles y teclas de vídeo; avatares y banners a tamaño completo
  - Describe una imagen para encontrarla (Claude, con tu propia clave)
- **Reverse:** Un GIF al revés, o hacia delante y luego hacia atrás.
- **PetPet:** Un GIF de una mano que acaricia el avatar de alguien o una imagen.
- **TomaTomato:** Tomates lanzados al avatar de alguien o a una imagen.
- **Bonk:** Un mazo de madera golpea el avatar de alguien o una imagen.
- **Slap:** Una bofetada gigante de revés para el avatar de alguien o una imagen.
- **Jail:** Unos barrotes caen sobre el avatar de alguien o una imagen.
- **Party:** El avatar de alguien o una imagen rebota por todos los colores con confeti.
- **Speech Bubble:** El meme del bocadillo: una burbuja transparente recortada de una imagen.
- **Triggered:** El avatar de alguien o una imagen tiembla sobre una barra roja TRIGGERED.
- **Spin:** El avatar de alguien o una imagen, recortado en círculo, gira sin parar.
- **Wanted:** Un viejo cartel de se busca con el avatar de alguien o una imagen.
- **RIP:** El avatar de alguien o una imagen en una lápida.

### Emojis y stickers

- **Emoji:** Los emojis de todos los servidores en un solo selector.
  - Todos los servidores en una barra, favoritos con carpetas, usados hace poco
  - Búsqueda en todos tus servidores
  - Añade un emoji a un servidor que gestiones, con comprobación del nombre y huecos libres
- **Stickers:** Los stickers de todos los servidores en un solo selector.
  - Favoritos con carpetas, búsqueda en todos tus servidores
  - Añade un sticker a un servidor que gestiones
- **Emoji Downloader:** Guarda los emojis y stickers de un servidor.
  - Clic derecho en un emoji, una reacción o un sticker para guardarlo
  - Un servidor entero en un zip

### Chat

- **Chat Summary:** Claude resume el chat desde tu último mensaje.
  - Solo tú lo ves
  - Desde un mensaje hasta ahora, por partes, o las últimas horas
  - Los mensajes que lee van a Claude con tu propia clave
- **Image Finder:** Describe una imagen y Claude la encuentra en el canal.
  - Enlaces a los mensajes encontrados
  - Copias pequeñas de las imágenes del canal van a Claude con tu propia clave
- **Auto Translate:** Mensajes en otros idiomas, traducidos debajo.
  - Una persona, un canal o todo
  - Tus propios mensajes en el idioma de alguien antes de enviarlos
  - El texto del mensaje va a Google Translate, sin nombres
- **Messages:** Los mensajes borrados y editados siguen siendo legibles, solo para ti.
  - Mensajes borrados marcados en el chat y en una lista con búsqueda
  - Lo que decía antes un mensaje editado; clic derecho para descartarlo
  - Los enlaces a publicaciones se reescriben para que sus vídeos se reproduzcan
  - No en los canales, servidores ni con las personas que excluyas

### Personas y voz

- **People:** Colores de rol, quién reaccionó, número de miembros, zonas horarias.
  - Colores de rol en menciones, en canales de voz y en la lista de reacciones
  - Avatares pequeños de quién reaccionó en cada reacción
  - Cuándo viste a alguien por primera vez y los nombres que tuvo
  - La hora local de alguien junto a sus mensajes
- **Voice:** Quién está en tu canal de voz, con botones para gestionarlo.
  - Mueve, silencia, ensordece o desconecta a personas donde tengas permiso
  - Mueve o silencia a todos a la vez
  - Ensordecido falso, No me muevas
  - Un registro de quién entró y salió, hasta que cierres Fluxer
- **Privacy:** Escritura silenciosa, enlaces limpios, imágenes limpias.
  - Los demás no ven «está escribiendo…»
  - Se quitan los rastreadores de los enlaces que envías
  - Se quitan lugar, cámara y fechas de las imágenes antes de subirlas; nombres de archivo aleatorios
- **Audit Log:** El registro de auditoría de un servidor para leer, buscar y exportar.
  - Quién hizo qué, cuándo y por qué, con el antes y el después
  - Filtra por persona, tipo y fecha; guárdalo como archivo
  - Solo en servidores donde puedas verlo

### Fluxer

- **Menus:** Oculta, pliega o cambia el nombre de las opciones del clic derecho.
  - Cada línea: Mostrar, En Más, Oculta o tu propio nombre
  - Por menú: persona, mensaje, canal, servidor

Una copia más nueva de un plugin solo llega cuando pulsas **Buscar actualizaciones**, y solo si es exactamente el archivo de la lista de este repositorio (SHA-256). Un navegador pide para eso, y para tus propios plugins, un interruptor más, **Permitir scripts de usuario** (Allow user scripts), en la página de la extensión.

### Tus propios plugins

Puedes añadir plugins escritos por ti o por otros: menú aG → **Tienda de plugins** → **Tus propios plugins…** → **Añadir un archivo de plugin…**. Primero ves su nombre y su código, y empieza desactivado. Un plugin así puede leer lo que ves en Fluxer, actuar allí como si fueras tú y conectarse por su cuenta, así que añade solo lo que te merezca confianza. [PLUGINS.md](PLUGINS.md) (en inglés) explica cómo hacer uno.

## Conviene saber

- **Messages** guarda los mensajes borrados y editados, solo para ti. Quizá alguien borró algo por una razón: trátalo con cuidado. Puedes excluir personas, canales y servidores.
- **Arreglar vistas previas** (desactivado) cambia los enlaces que envías de X, Instagram, TikTok y similares por enlaces de sitios de otras personas (como fxtwitter.com), para que el vídeo se vea en el chat.
- Fluxer puede cambiar su sitio en cualquier momento; un plugin puede dejar de funcionar hasta que se actualice. Usar complementos es decisión tuya: consulta las condiciones de Fluxer.

## Dónde guarda las cosas

En la aplicación de escritorio: el archivo `settings.json` en `aGolden\aGoldenForFluxer`, en tu carpeta de usuario. En un navegador: el espacio propio de la extensión. Guarda ajustes, favoritos, mensajes guardados, tus propios plugins y tus claves. Las claves no están cifradas ahí, así que quien pueda usar tu cuenta del ordenador o tu perfil del navegador podría leerlas.

**Ajustes → Copia y restauración** pone todo menos las claves en un solo archivo en tus Descargas.

## Lo que envía por internet

Por sí solo, nada. Cada lugar de abajo está desactivado hasta que lo permitas, y se te pregunta una vez más:

| | | |
|---|---|---|
| **Sitios de GIF** | GIPHY, Klipy, Imgur y Reddit reciben las palabras que buscas (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Recibe el texto de los mensajes que haces traducir, sin nombres (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Recibe los mensajes o imágenes sobre los que preguntas, con tu propia clave (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Actualizaciones de plugins** | GitHub, solo cuando pulsas Buscar actualizaciones en la tienda. | `raw.githubusercontent.com` |

Lo que un plugin hace en Fluxer (leer las imágenes de un canal, abrir el registro de auditoría, mover a alguien en voz, añadir un emoji) va al servidor de Fluxer en el que estás, en tu nombre, cuando lo pides o cuando lo necesita una opción que activaste.

Tus ajustes, favoritos y claves se quedan en este ordenador. No se envía nada al creador, y no hay registros, anuncios ni estadísticas.

<a id="check"></a>

## Compruébalo tú mismo

- **El código** está todo aquí: `extension/` es exactamente lo que cargas, `desktop/` es lo que lo pone en la aplicación de escritorio, `store/` es lo que lee la tienda de plugins.

- **Creado por GitHub:** GitHub Actions hace cada versión a partir de este código ([`build.yml`](.github/workflows/build.yml)); nada se sube a mano. También firma un registro, que se comprueba con la [CLI de GitHub](https://cli.github.com):

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 y VirusTotal:** cada versión indica el SHA-256 del archivo y enlaza su análisis.

## Eliminarlo

**Ajustes → Zona de peligro → Olvidar todo** vacía lo que guarda. Después, en la aplicación de escritorio: cierra Fluxer, haz doble clic en `Remove from Fluxer.cmd` y borra la carpeta `aGolden\aGoldenForFluxer`. En un navegador: pulsa **Quitar** en la página de extensiones y borra la carpeta.

## Notas

- Un proyecto de afición, tal cual, sin garantía.
- Los GIF se hacen con [gifenc](https://github.com/mattdesl/gifenc) y los zip con [fflate](https://github.com/101arrowz/fflate) (ambos MIT); sus licencias están en `extension/THIRD-PARTY.txt`.
- ¿Un error? [Abre una incidencia](../../issues/new/choose) (sin datos personales). ¿Un problema de seguridad? Mira [SECURITY.md](.github/SECURITY.md). En el menú aG, **Ajustes → Proponer una idea o informar de un error** abre esta página.

## Qué cambió

Ver [CHANGELOG.md](CHANGELOG.md) (en inglés).

## Licencia

[MIT](LICENSE)
