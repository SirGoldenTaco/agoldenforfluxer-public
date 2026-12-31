<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Plugins para o Fluxer para o aplicativo de computador e para o seu navegador: um seletor de GIF maior, um visualizador de mídia, tradução, resumos do chat, os emojis e figurinhas de todos os seus servidores em um só lugar, ferramentas de servidor e GIFs divertidos. Um botão dourado aG ao lado da caixa de mensagem abre o menu.

Gratuito e de código aberto. O GitHub cria o download a partir do código deste repositório, e você mesmo pode conferir (veja [Verifique você mesmo](#check)).

**Tudo fica desligado até você ligar.** Não é feito nem apoiado pelo Fluxer.

## Idiomas

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 idiomas: o menu, a loja de plugins e a página de configurações. As telas próprias dos plugins estão em inglês por enquanto. Tudo menos o inglês foi traduzido com uma IA, então uma linha pode soar um pouco dura: correções são bem-vindas (abra uma issue).

## Agradecimentos especiais

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Pré-visualização

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Loja de plugins"></a><br><b>Loja de plugins</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Plugins"></a><br><b>Plugins</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="Primeiros passos"></a><br><b>Primeiros passos</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Configurações"></a><br><b>Configurações</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Início"></a><br><b>Início</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Onde ele pode ir na internet"></a><br><b>Onde ele pode ir na internet</b></td></tr>
</table>

<a id="install"></a>

## Instalar

Funciona no **aplicativo do Fluxer para Windows** e no **Chrome, Edge, Brave, Opera e Vivaldi** em um computador (Chromium 120 ou mais novo). É um só download para os dois. Não no Firefox nem no aplicativo de celular, e não testado no aplicativo para Mac ou Linux.

Baixe **`aGolden-for-Fluxer-….zip`** da [versão mais recente](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) e descompacte em uma pasta que você vai manter.

### No aplicativo do Fluxer (Windows)

1. Feche o Fluxer: clique com o botão direito no ícone ao lado do relógio e escolha Sair.
2. Clique duas vezes em `Install in Fluxer.cmd` nessa pasta. O Windows pode perguntar antes, porque o arquivo veio da internet; é texto simples, então você pode lê-lo antes de executar.
3. Abra ou recarregue o Fluxer e pressione o botão dourado aG ao lado da caixa de mensagem. **Primeiros passos** deixa você escolher o que quer.

Uma atualização do Fluxer tira os plugins de novo. `Open Fluxer with plugins.cmd` os coloca de volta e abre o Fluxer: crie um atalho para ele e abra o Fluxer assim. Fica em `aGolden\aGoldenForFluxer`, na sua pasta de usuário. Ou ative **Colocar os plugins de volta após uma atualização do Fluxer** em **Configurações**, no menu aG. `Install in Fluxer.cmd` pergunta isso uma vez.

Os arquivos do próprio Fluxer ficam como estão: só `app.asar` tem outro nome enquanto os plugins estão dentro.

### No aplicativo de computador à mão, sem os arquivos .cmd (Windows)

1. Feche o Fluxer: clique com o botão direito no ícone ao lado do relógio e escolha Sair.
2. Crie a pasta `aGolden\aGoldenForFluxer` na sua pasta de usuário e copie para ela tudo o que está na pasta descompactada.
3. Cole `%LOCALAPPDATA%\fluxer_desktop\current\resources` na barra de endereço do Explorador de Arquivos e copie a pasta `app`, que está na pasta `desktop` do download, para a pasta que se abre. Se já houver uma pasta `app`, pare: outro complemento a usa.
4. Nessa mesma pasta, renomeie o arquivo `app.asar` para `_app.asar` e a pasta `app.asar.unpacked` para `_app.asar.unpacked`.
5. Abra ou recarregue o Fluxer e pressione o botão dourado aG ao lado da caixa de mensagem. **Primeiros passos** deixa você escolher o que quer.

Depois de uma atualização do Fluxer, feche-o e repita os passos 3 e 4. Para tirar os plugins à mão: feche o Fluxer, apague essa pasta `app` e devolva a `_app.asar` e `_app.asar.unpacked` os nomes antigos.

### Em um navegador

1. Abra `chrome://extensions` (Edge: `edge://extensions`) e ligue o **Modo do desenvolvedor**.
2. Pressione **Carregar sem compactação** e escolha a pasta que tem o `manifest.json`.
3. Abra ou recarregue o Fluxer e pressione o botão dourado aG ao lado da caixa de mensagem. **Primeiros passos** deixa você escolher o que quer.

Funciona em fluxer.com. Para o seu próprio servidor Fluxer: clique com o botão direito no ícone da extensão → Opções → **Adicionar seu próprio servidor**; o navegador pergunta antes.

Para atualizar: faça o mesmo com a nova versão (em um navegador: descompacte-a na mesma pasta e pressione ⟳ na página de extensões). Suas configurações ficam.

## Os plugins

26 plugins estão na loja, dentro do menu. Eles vêm com o download, então adicionar um não precisa de internet, e cada um começa com as opções desligadas.

### Imagens e GIFs

- **GIF Picker:** Um seletor de GIFs maior.
  - Os GIFs do Fluxer, GIPHY, Klipy, Imgur e Reddit, uma linha por site (GIPHY, Klipy e Imgur com sua própria chave gratuita)
  - Favoritos com pastas, quantos você quiser; faça backup e restaure
  - Enviados há pouco, controle de tamanho, nível de segurança do conteúdo
  - Descreva o GIF que você quer (Claude, com sua própria chave)
- **Media Viewer:** Todas as imagens, GIFs, vídeos e arquivos de um canal ou servidor em uma grade.
  - Filtre por tipo, pessoa ou palavras; mais antigos ou mais novos primeiro
  - Controles e teclas de vídeo; avatares e banners em tamanho real
  - Descreva uma imagem para encontrá-la (Claude, com sua própria chave)
- **Reverse:** Um GIF de trás para frente, ou para frente e depois para trás.
- **PetPet:** Um GIF de uma mão fazendo carinho no avatar de alguém ou em uma imagem.
- **TomaTomato:** Tomates jogados no avatar de alguém ou em uma imagem.
- **Bonk:** Um martelo de madeira acerta o avatar de alguém ou uma imagem.
- **Slap:** Um tapa gigante com as costas da mão no avatar de alguém ou em uma imagem.
- **Jail:** Grades de prisão caem sobre o avatar de alguém ou uma imagem.
- **Party:** O avatar de alguém ou uma imagem pula por todas as cores com confete.
- **Speech Bubble:** O meme do balão de fala: um balão transparente recortado de uma imagem.
- **Triggered:** O avatar de alguém ou uma imagem treme sobre uma barra vermelha TRIGGERED.
- **Spin:** O avatar de alguém ou uma imagem, recortado em círculo, gira sem parar.
- **Wanted:** Um cartaz antigo de procurado com o avatar de alguém ou uma imagem.
- **RIP:** O avatar de alguém ou uma imagem em uma lápide.

### Emojis e figurinhas

- **Emoji:** Os emojis de todos os servidores em um só seletor.
  - Todos os servidores em uma barra, favoritos com pastas, usados há pouco
  - Busca em todos os seus servidores
  - Adicione um emoji a um servidor que você gerencia, com verificação do nome e vagas restantes
- **Stickers:** As figurinhas de todos os servidores em um só seletor.
  - Favoritos com pastas, busca em todos os seus servidores
  - Adicione uma figurinha a um servidor que você gerencia
- **Emoji Downloader:** Salve os emojis e as figurinhas de um servidor.
  - Clique com o botão direito em um emoji, uma reação ou uma figurinha para salvar
  - Um servidor inteiro em um zip

### Chat

- **Chat Summary:** Claude resume o chat desde a sua última mensagem.
  - Só você vê
  - De uma mensagem até agora, em partes, ou as últimas horas
  - As mensagens lidas vão para o Claude com sua própria chave
- **Image Finder:** Descreva uma imagem e Claude a encontra no canal.
  - Links para as mensagens encontradas
  - Cópias pequenas das imagens do canal vão para o Claude com sua própria chave
- **Auto Translate:** Mensagens em outros idiomas, traduzidas logo abaixo.
  - Uma pessoa, um canal ou tudo
  - Suas próprias mensagens no idioma de alguém antes de enviar
  - O texto da mensagem vai para o Google Tradutor, sem nomes
- **Messages:** Mensagens apagadas e editadas continuam legíveis, só para você.
  - Mensagens apagadas marcadas no chat e em uma lista com busca
  - O que uma mensagem editada dizia antes; botão direito para dispensar
  - Links de publicações são reescritos para que os vídeos toquem
  - Não nos canais, servidores ou pessoas que você deixar de fora

### Pessoas e voz

- **People:** Cores de cargo, quem reagiu, número de membros, fusos horários.
  - Cores de cargo nas menções, nos canais de voz e na lista de reações
  - Avatares pequenos de quem reagiu em cada reação
  - Quando você viu alguém pela primeira vez e os nomes que a pessoa teve
  - A hora local de alguém ao lado das mensagens
- **Voice:** Quem está no seu canal de voz, com botões para gerenciar.
  - Mova, silencie, ensurdeça ou desconecte pessoas onde você puder
  - Mova ou silencie todos de uma vez
  - Ensurdecido falso, Não me mova
  - Um registro de quem entrou e saiu, até você fechar o Fluxer
- **Privacy:** Digitação silenciosa, links limpos, imagens limpas.
  - Os outros não veem “está digitando…”
  - Partes de rastreamento são tiradas dos links que você envia
  - Local, câmera e datas são tirados das imagens antes do envio; nomes de arquivo aleatórios
- **Audit Log:** O registro de auditoria de um servidor para ler, buscar e exportar.
  - Quem fez o quê, quando e por quê, com antes e depois
  - Filtre por pessoa, tipo e data; salve em um arquivo
  - Só em servidores onde você pode ver

### O próprio Fluxer

- **Menus:** Oculte, agrupe ou renomeie as opções do botão direito.
  - Cada linha: Mostrar, Em Mais, Oculta ou seu próprio nome
  - Por menu: pessoa, mensagem, canal, servidor

Uma cópia mais nova de um plugin só chega quando você pressiona **Procurar atualizações**, e só se for exatamente o arquivo da lista deste repositório (SHA-256). Um navegador pede mais uma chave para isso e para os seus próprios plugins, **Permitir scripts do usuário** (Allow user scripts), na página da extensão.

### Seus próprios plugins

Você pode adicionar plugins escritos por você ou por outros: menu aG → **Loja de plugins** → **Seus próprios plugins…** → **Adicionar um arquivo de plugin…**. Primeiro você vê o nome e o código, e ele começa desligado. Um plugin assim pode ler o que você vê no Fluxer, agir ali como você e se conectar sozinho, então adicione só o que for de confiança. [PLUGINS.md](PLUGINS.md) (em inglês) mostra como fazer um.

## Bom saber

- **Messages** guarda mensagens apagadas e editadas, só para você. Alguém pode ter apagado algo por um motivo: trate com cuidado. Você pode deixar pessoas, canais e servidores de fora.
- **Consertar prévias** (desligado) troca os links que você envia do X, Instagram, TikTok e similares por links de sites de outras pessoas (como fxtwitter.com), para o vídeo tocar no chat.
- O Fluxer pode mudar o site a qualquer momento; um plugin pode parar de funcionar até ser atualizado. Usar complementos é escolha sua: confira os termos do Fluxer.

## Onde ele guarda as coisas

No aplicativo de computador: o arquivo `settings.json` em `aGolden\aGoldenForFluxer`, na sua pasta de usuário. Em um navegador: o espaço próprio da extensão. Ali ficam configurações, favoritos, mensagens guardadas, seus próprios plugins e suas chaves. As chaves não são criptografadas ali, então quem puder usar sua conta do computador ou seu perfil do navegador poderia lê-las.

**Configurações → Backup e restauração** coloca tudo, menos as chaves, em um arquivo nos seus Downloads.

## O que ele envia pela internet

Sozinho, nada. Cada lugar abaixo fica desligado até você permitir, e a pergunta aparece mais uma vez:

| | | |
|---|---|---|
| **Sites de GIF** | GIPHY, Klipy, Imgur e Reddit recebem as palavras que você busca (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Recebe o texto das mensagens que você manda traduzir, sem nomes (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Recebe as mensagens ou imagens sobre as quais você pergunta, com sua própria chave (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Atualizações de plugins** | GitHub, só quando você aperta Procurar atualizações na loja de plugins. | `raw.githubusercontent.com` |

O que um plugin faz no Fluxer (ler as imagens de um canal, abrir o registro de auditoria, mover alguém na voz, adicionar um emoji) vai para o servidor Fluxer em que você está, em seu nome, quando você pede ou quando uma opção que você ligou precisa.

Suas configurações, favoritos e chaves ficam neste computador. Nada é enviado ao criador, e não há registros, anúncios nem estatísticas.

<a id="check"></a>

## Verifique você mesmo

- **O código** está todo aqui: `extension/` é exatamente o que você carrega, `desktop/` é o que o coloca no aplicativo de computador, `store/` é o que a loja de plugins lê.

- **Criado pelo GitHub:** o GitHub Actions faz cada versão a partir deste código ([`build.yml`](.github/workflows/build.yml)); nada é enviado à mão. Ele também assina um registro, que a [CLI do GitHub](https://cli.github.com) confere:

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 e VirusTotal:** cada versão mostra o SHA-256 do arquivo e um link para a análise.

## Removendo

**Configurações → Zona de perigo → Esquecer tudo** esvazia o que ele guarda. Depois, no aplicativo de computador: feche o Fluxer, clique duas vezes em `Remove from Fluxer.cmd` e apague a pasta `aGolden\aGoldenForFluxer`. Em um navegador: pressione **Remover** na página de extensões e apague a pasta.

## Observações

- Um projeto de hobby, como está, sem garantia.
- Os GIFs são feitos com [gifenc](https://github.com/mattdesl/gifenc) e os zips com [fflate](https://github.com/101arrowz/fflate) (ambos MIT); as licenças estão em `extension/THIRD-PARTY.txt`.
- Achou um erro? [Abra uma issue](../../issues/new/choose) (sem dados pessoais). Um problema de segurança? Veja [SECURITY.md](.github/SECURITY.md). No menu aG, **Configurações → Sugerir uma ideia ou relatar um bug** abre esta página.

## O que mudou

Veja [CHANGELOG.md](CHANGELOG.md) (em inglês).

## Licença

[MIT](LICENSE)
