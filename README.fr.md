<!-- source-sha256: fc0513c6323fed2c5b0225ad7894a0366a2ff4845cbd28ce4c557fca1990bc15 -->

# aGolden for Fluxer

Des plugins pour Fluxer dans votre navigateur : un plus grand sélecteur de GIF, une visionneuse de médias, la traduction, des résumés de discussion, les emojis et autocollants de tous vos serveurs au même endroit, des outils de serveur et des GIF amusants. Un bouton doré aG à côté de la zone de message ouvre le menu.

Gratuit et open source. Le téléchargement est construit par GitHub à partir du code de ce dépôt, et vous pouvez le vérifier vous-même (voir [Vérifier vous-même](#check)).

**Tout est désactivé tant que vous ne l'activez pas.** Ni créé ni approuvé par Fluxer.

## Langues

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 langues : le menu, la boutique de plugins et la page de l'extension. Les écrans propres aux plugins sont en anglais pour l'instant. Tout sauf l'anglais a été traduit avec une IA, une ligne peut donc sonner un peu raide : corrections bienvenues (ouvrez un ticket).

## Remerciements spéciaux

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Aperçu

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Boutique"></a><br><b>Boutique</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Plugins"></a><br><b>Plugins</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="Premiers pas"></a><br><b>Premiers pas</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Réglages"></a><br><b>Réglages</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Accueil"></a><br><b>Accueil</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Où il peut aller sur Internet"></a><br><b>Où il peut aller sur Internet</b></td></tr>
</table>

<a id="install"></a>

## Installer

Fonctionne dans Chrome, Edge, Brave, Opera et Vivaldi sur ordinateur (Chromium 120 ou plus récent). Pas dans Firefox, ni dans l'application de bureau ou mobile de Fluxer.

1. Téléchargez **`aGolden-for-Fluxer-….zip`** depuis la [dernière version](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) et décompressez-le dans un dossier que vous gardez.
2. Ouvrez `chrome://extensions` (Edge : `edge://extensions`) et activez le **mode développeur**.
3. Appuyez sur **Charger l'extension non empaquetée** et choisissez le dossier qui contient `manifest.json`.
4. Ouvrez ou rechargez Fluxer et appuyez sur le bouton doré aG à côté de la zone de message. **Premiers pas** vous laisse choisir ce que vous voulez.

Fonctionne sur fluxer.com. Pour votre propre serveur Fluxer : clic droit sur l'icône de l'extension → Options → **Ajouter votre propre serveur** ; votre navigateur demande d'abord.

Pour mettre à jour : décompressez la nouvelle version dans le même dossier et appuyez sur ⟳ sur la page des extensions. Vos réglages restent.

## Les plugins

25 plugins sont dans la boutique, dans le menu. Ils viennent avec l'extension : en ajouter un ne demande pas Internet, et chacun commence avec ses options désactivées.

### Images et GIF

- **GIF Picker:** Un plus grand sélecteur de GIF.
  - Les GIF de Fluxer, GIPHY, Klipy, Imgur et Reddit, une ligne par site (GIPHY, Klipy et Imgur avec votre propre clé gratuite)
  - Des favoris en dossiers, autant que vous voulez ; à sauvegarder et restaurer
  - Envoyés récemment, taille réglable, niveau de sécurité du contenu
  - Décrivez le GIF voulu (Claude, avec votre propre clé)
- **Media Viewer:** Toutes les images, GIF, vidéos et fichiers d'un salon ou d'un serveur dans une grille.
  - Filtrer par type, personne ou mots ; du plus ancien ou du plus récent
  - Commandes et touches vidéo ; avatars et bannières en grand
  - Décrivez une image pour la retrouver (Claude, avec votre propre clé)
- **Reverse:** Un GIF joué à l'envers, ou à l'endroit puis à l'envers.
- **PetPet:** Un GIF d'une main qui caresse l'avatar de quelqu'un ou une image.
- **TomaTomato:** Des tomates lancées sur l'avatar de quelqu'un ou une image.
- **Bonk:** Un maillet en bois assomme l'avatar de quelqu'un ou une image.
- **Jail:** Des barreaux de prison tombent devant l'avatar de quelqu'un ou une image.
- **Party:** L'avatar de quelqu'un ou une image rebondit de toutes les couleurs, avec des confettis.
- **Speech Bubble:** Le mème de la bulle : une bulle transparente découpée dans une image.
- **Triggered:** L'avatar de quelqu'un ou une image tremble au-dessus d'une barre rouge TRIGGERED.
- **Spin:** L'avatar de quelqu'un ou une image, découpé en rond, tourne en boucle.
- **Wanted:** Une vieille affiche de recherche avec l'avatar de quelqu'un ou une image.
- **RIP:** L'avatar de quelqu'un ou une image sur une pierre tombale.

### Émojis et autocollants

- **Emoji:** Les émojis de tous vos serveurs dans un seul sélecteur.
  - Tous les serveurs sur une barre, des favoris en dossiers, les derniers utilisés
  - Recherche dans tous vos serveurs
  - Ajoutez un émoji à un serveur que vous gérez, avec vérification du nom et places restantes
- **Stickers:** Les autocollants de tous vos serveurs dans un seul sélecteur.
  - Des favoris en dossiers, une recherche dans tous vos serveurs
  - Ajoutez un autocollant à un serveur que vous gérez
- **Emoji Downloader:** Enregistrez les émojis et autocollants d'un serveur.
  - Clic droit sur un émoji, une réaction ou un autocollant pour l'enregistrer
  - Un serveur entier dans un seul zip

### Discussion

- **Chat Summary:** Claude résume la discussion depuis votre dernier message.
  - Vous seul le voyez
  - D'un message jusqu'à maintenant, par parties, ou les dernières heures
  - Les messages lus vont à Claude avec votre propre clé
- **Image Finder:** Décrivez une image et Claude la retrouve dans le salon.
  - Des liens vers les messages trouvés
  - De petites copies des images du salon vont à Claude avec votre propre clé
- **Auto Translate:** Les messages en d'autres langues, traduits juste en dessous.
  - Une personne, un salon, ou tout
  - Vos propres messages dans la langue de quelqu'un avant de les envoyer
  - Le texte du message va à Google Traduction, sans les noms
- **Messages:** Les messages supprimés et modifiés restent lisibles, pour vous seulement.
  - Messages supprimés marqués dans la discussion et dans une liste consultable
  - Ce que disait un message avant sa modification ; clic droit pour l'écarter
  - Les liens vers des publications sont réécrits pour que leurs vidéos se lisent
  - Pas dans les salons ou serveurs, ni pour les personnes, que vous excluez

### Personnes et vocal

- **People:** Couleurs de rôle, qui a réagi, nombre de membres, fuseaux horaires.
  - Couleurs de rôle sur les mentions, dans les salons vocaux et la liste des réactions
  - Petits avatars de qui a réagi, sur chaque réaction
  - Quand vous avez vu quelqu'un pour la première fois, et ses anciens noms
  - L'heure locale de quelqu'un à côté de ses messages
- **Voice:** Qui est dans votre salon vocal, avec des boutons pour le gérer.
  - Déplacer, rendre muet, rendre sourd ou déconnecter, là où vous en avez le droit
  - Déplacer ou rendre muet tout le monde d'un coup
  - Fausse sourdine, Ne me déplacez pas
  - Un journal des arrivées et départs, jusqu'à la fermeture de Fluxer
- **Privacy:** Écriture discrète, liens propres, images propres.
  - Les autres ne voient pas « est en train d'écrire… »
  - Les éléments de pistage sont retirés des liens que vous envoyez
  - Lieu, appareil et dates sont retirés des images avant l'envoi ; noms de fichier aléatoires
- **Audit Log:** Le journal d'audit d'un serveur, à lire, chercher et exporter.
  - Qui a fait quoi, quand et pourquoi, avec l'avant et l'après
  - Filtrer par personne, type et date ; enregistrer dans un fichier
  - Seulement sur les serveurs où vous pouvez le voir

### Fluxer lui-même

- **Menus:** Masquer, replier ou renommer les options du clic droit.
  - Chaque ligne : Afficher, Dans Plus, Masquée, ou votre propre nom
  - Par menu : personne, message, salon, serveur

Une copie plus récente d'un plugin n'arrive que si vous appuyez sur **Rechercher des mises à jour**, et seulement si c'est exactement le fichier de la liste de ce dépôt (SHA-256). Votre navigateur demande pour cela un réglage de plus, **Autoriser les scripts utilisateur** (Allow user scripts) sur la page de l'extension.

## Bon à savoir

- **Messages** garde les messages supprimés et modifiés, pour vous seul. Quelqu'un a peut-être supprimé quelque chose pour une raison : soyez respectueux. Vous pouvez exclure des personnes, des salons et des serveurs.
- **Réparer les aperçus** (désactivé) transforme les liens que vous envoyez vers X, Instagram, TikTok et autres en liens de sites tenus par d'autres personnes (comme fxtwitter.com), pour que la vidéo se lise dans la discussion.
- Fluxer peut changer son site à tout moment ; un plugin peut alors cesser de fonctionner jusqu'à sa mise à jour. Utiliser des modules est votre choix : consultez les conditions de Fluxer.

## Où les choses sont gardées

Dans ce navigateur, dans l'espace propre à l'extension : réglages, favoris, messages gardés et vos clés. Les clés n'y sont pas chiffrées : quelqu'un qui peut utiliser votre profil de navigateur pourrait les lire.

**Réglages → Sauvegarder et restaurer** met tout, sauf les clés, dans un seul fichier de vos Téléchargements.

## Ce qui est envoyé sur Internet

De lui-même, rien. Chaque endroit ci-dessous est désactivé tant que vous ne l'autorisez pas, et votre navigateur demande aussi :

| | | |
|---|---|---|
| **Sites de GIF** | GIPHY, Klipy, Imgur et Reddit reçoivent les mots que vous cherchez (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Reçoit le texte des messages que vous faites traduire, sans les noms (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Reçoit les messages ou images sur lesquels vous l'interrogez, avec votre propre clé (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Mises à jour des plugins** | GitHub, seulement quand vous appuyez sur Rechercher des mises à jour dans la boutique. | `raw.githubusercontent.com` |

Ce qu'un plugin fait dans Fluxer (lire les images d'un salon, ouvrir le journal d'audit, déplacer quelqu'un en vocal, ajouter un emoji) va au serveur Fluxer où vous êtes, en votre nom, quand vous le demandez ou quand une option que vous avez activée en a besoin.

Vos réglages, favoris et clés restent dans cette extension, sur cet ordinateur. Rien n'est envoyé au créateur ; il n'y a ni journaux, ni publicité, ni statistiques.

<a id="check"></a>

## Vérifier vous-même

- **Le code** est entièrement ici : `extension/` est exactement ce que vous chargez, `store/` est ce que lit la boutique de plugins.

- **Construit par GitHub :** GitHub Actions fait chaque version à partir de ce code ([`build.yml`](.github/workflows/build.yml)) ; rien n'est envoyé à la main. Il en signe aussi une trace, que vérifie la [CLI de GitHub](https://cli.github.com) :

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 et VirusTotal :** chaque version indique le SHA-256 du fichier et un lien vers son analyse.

## Le supprimer

**Réglages → Zone de danger → Tout oublier** vide ce qui est gardé. Appuyez ensuite sur **Supprimer** sur la page des extensions de votre navigateur et supprimez le dossier.

## Notes

- Un projet de loisir, fourni tel quel, sans garantie.
- Les GIF sont faits avec [gifenc](https://github.com/mattdesl/gifenc) et les zips avec [fflate](https://github.com/101arrowz/fflate) (tous deux MIT) ; leurs licences sont dans `extension/THIRD-PARTY.txt`.
- Un bug ? [Ouvrez un ticket](../../issues/new/choose) (sans détails personnels). Un problème de sécurité ? Voir [SECURITY.md](.github/SECURITY.md).

## Ce qui a changé

Voir [CHANGELOG.md](CHANGELOG.md) (en anglais).

## Licence

[MIT](LICENSE)
