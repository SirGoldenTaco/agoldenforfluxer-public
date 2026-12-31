<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Fluxer'ın masaüstü uygulaması ve tarayıcınız için eklentiler: daha büyük bir GIF seçici, medya görüntüleyici, çeviri, sohbet özetleri, tüm sunucularınızın emojileri ve çıkartmaları tek yerde, sunucu araçları ve eğlenceli GIF'ler. Mesaj kutusunun yanındaki altın renkli aG düğmesi menüyü açar.

Ücretsiz ve açık kaynak. İndirilen dosyayı GitHub bu depodaki koddan oluşturur ve bunu kendiniz kontrol edebilirsiniz (bkz. [Kendiniz kontrol edin](#check)).

**Siz açana kadar her şey kapalıdır.** Fluxer tarafından yapılmadı veya onaylanmadı.

## Diller

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 dil: menü, eklenti mağazası ve ayarlar sayfası. Eklentilerin kendi ekranları şimdilik İngilizce. İngilizce dışındakiler bir yapay zekâ ile çevrildi, bir satır biraz katı gelebilir: düzeltmeler memnuniyetle karşılanır (bir sorun kaydı açın).

## Özel teşekkürler

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Önizleme

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Eklenti mağazası"></a><br><b>Eklenti mağazası</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Eklentiler"></a><br><b>Eklentiler</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="İlk adımlar"></a><br><b>İlk adımlar</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Ayarlar"></a><br><b>Ayarlar</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Ana sayfa"></a><br><b>Ana sayfa</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="İnternette nereye gidebilir"></a><br><b>İnternette nereye gidebilir</b></td></tr>
</table>

<a id="install"></a>

## Kurulum

**Windows'taki Fluxer masaüstü uygulamasında** ve bilgisayarda **Chrome, Edge, Brave, Opera ve Vivaldi**'de çalışır (Chromium 120 veya daha yeni). İkisi için tek indirme. Firefox'ta ve telefon uygulamasında çalışmaz; Mac veya Linux masaüstü uygulamasında denenmedi.

[En son sürümden](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) **`aGolden-for-Fluxer-….zip`** dosyasını indirin ve saklayacağınız bir klasöre çıkarın.

### Fluxer masaüstü uygulamasında (Windows)

1. Fluxer'dan çıkın: saatin yanındaki simgesine sağ tıklayıp Çıkış'ı seçin.
2. O klasördeki `Install in Fluxer.cmd` dosyasına çift tıklayın. Dosya internetten geldiği için Windows önce sorabilir; düz metindir, çalıştırmadan önce okuyabilirsiniz.
3. Fluxer'ı açın veya yenileyin ve mesaj kutusunun yanındaki altın renkli aG düğmesine basın. **İlk adımlar** ne istediğinizi seçmenizi sağlar.

Bir Fluxer güncellemesi eklentileri yeniden çıkarır. `Open Fluxer with plugins.cmd` onları geri koyar ve Fluxer'ı açar: ona bir kısayol yapın ve Fluxer'ı onunla açın. Kullanıcı klasörünüzdeki `aGolden\aGoldenForFluxer` içindedir. Ya da aG menüsünde **Ayarlar** içinden **Fluxer güncellemesinden sonra eklentileri geri koy** seçeneğini açın. `Install in Fluxer.cmd` bunu size bir kez sorar.

Fluxer'ın kendi dosyaları olduğu gibi kalır: eklentiler içerideyken yalnızca `app.asar` başka bir ad taşır.

### Masaüstü uygulamasına elle, .cmd dosyaları olmadan (Windows)

1. Fluxer'dan çıkın: saatin yanındaki simgesine sağ tıklayıp Çıkış'ı seçin.
2. Kullanıcı klasörünüzde `aGolden\aGoldenForFluxer` klasörünü oluşturun ve çıkarılan klasördeki her şeyi içine kopyalayın.
3. Dosya Gezgini'nin adres çubuğuna `%LOCALAPPDATA%\fluxer_desktop\current\resources` yapıştırın ve indirmenin `desktop` klasöründeki `app` klasörünü açılan klasöre kopyalayın. Orada zaten bir `app` klasörü varsa durun: başka bir eklenti onu kullanıyor.
4. Aynı klasörde `app.asar` dosyasının adını `_app.asar`, `app.asar.unpacked` klasörünün adını `_app.asar.unpacked` yapın.
5. Fluxer'ı açın veya yenileyin ve mesaj kutusunun yanındaki altın renkli aG düğmesine basın. **İlk adımlar** ne istediğinizi seçmenizi sağlar.

Bir Fluxer güncellemesinden sonra Fluxer'dan çıkın ve 3. ve 4. adımları yeniden yapın. Eklentileri elle çıkarmak için: Fluxer'dan çıkın, o `app` klasörünü silin ve `_app.asar` ile `_app.asar.unpacked` için eski adlarını geri verin.

### Tarayıcıda

1. `chrome://extensions` (Edge: `edge://extensions`) sayfasını açın ve **Geliştirici modu**nu açın.
2. **Paketlenmemiş öğe yükle**ye basın ve içinde `manifest.json` olan klasörü seçin.
3. Fluxer'ı açın veya yenileyin ve mesaj kutusunun yanındaki altın renkli aG düğmesine basın. **İlk adımlar** ne istediğinizi seçmenizi sağlar.

fluxer.com'da çalışır. Kendi Fluxer sunucunuz için: uzantının simgesine sağ tıklayın → Seçenekler → **Kendi sunucunu ekle**; tarayıcınız önce sorar.

Güncellemek için: yeni sürümle aynısını yapın (tarayıcıda: aynı klasöre çıkarın ve uzantılar sayfasında ⟳ düğmesine basın). Ayarlarınız kalır.

## Eklentiler

Menüdeki eklenti mağazasında 26 eklenti var. İndirmeyle birlikte gelirler, bu yüzden eklemek internet gerektirmez ve her biri seçenekleri kapalı başlar.

### Resimler ve GIF'ler

- **GIF Picker:** Daha büyük bir GIF seçici.
  - Fluxer'ın kendi GIF'leri, GIPHY, Klipy, Imgur ve Reddit, her site için bir satır (GIPHY, Klipy ve Imgur kendi ücretsiz anahtarınla)
  - Klasörlü favoriler, istediğin kadar; yedekle ve geri yükle
  - Son gönderilenler, boyut kaydırıcısı, içerik güvenlik düzeyi
  - İstediğin GIF'i tarif et (Claude, kendi anahtarınla)
- **Media Viewer:** Bir kanalın ya da sunucunun tüm resimleri, GIF'leri, videoları ve dosyaları tek ızgarada.
  - Türe, kişiye ya da sözcüklere göre süz; önce en eski ya da en yeni
  - Video denetimleri ve tuşları; tam boyutta avatarlar ve bannerlar
  - Bulmak için bir resmi tarif et (Claude, kendi anahtarınla)
- **Reverse:** Geriye doğru ya da önce ileri sonra geri oynayan bir GIF.
- **PetPet:** Birinin avatarını ya da bir resmi okşayan el GIF'i.
- **TomaTomato:** Birinin avatarına ya da bir resme domates atılır.
- **Bonk:** Tahta bir tokmak birinin avatarına ya da bir resme vurur.
- **Slap:** Birinin avatarına ya da bir resme elin tersiyle dev bir tokat.
- **Jail:** Birinin avatarının ya da bir resmin önüne parmaklıklar iner.
- **Party:** Birinin avatarı ya da bir resim konfetiyle tüm renklerde zıplar.
- **Speech Bubble:** Konuşma balonu mimi: bir resimden kesilmiş saydam balon.
- **Triggered:** Birinin avatarı ya da bir resim kırmızı TRIGGERED şeridinin üstünde sallanır.
- **Spin:** Birinin avatarı ya da bir resim yuvarlak kesilip sürekli döner.
- **Wanted:** Birinin avatarı ya da bir resimle eski bir aranıyor afişi.
- **RIP:** Birinin avatarı ya da bir resim mezar taşında.

### Emoji ve çıkartmalar

- **Emoji:** Tüm sunucuların emojileri tek seçicide.
  - Tüm sunucular tek çubukta, klasörlü favoriler, son kullanılanlar
  - Tüm sunucularında arama
  - Yönettiğin bir sunucuya emoji ekle; ad denetimi ve kalan yerlerle
- **Stickers:** Tüm sunucuların çıkartmaları tek seçicide.
  - Klasörlü favoriler, tüm sunucularında arama
  - Yönettiğin bir sunucuya çıkartma ekle
- **Emoji Downloader:** Bir sunucunun emojilerini ve çıkartmalarını kaydet.
  - Kaydetmek için bir emojiye, tepkiye ya da çıkartmaya sağ tıkla
  - Bütün bir sunucu tek zip olarak

### Sohbet

- **Chat Summary:** Claude, son mesajından beri olan sohbeti özetler.
  - Yalnızca sen görürsün
  - Bir mesajdan şimdiye, bölümler hâlinde ya da son saatler
  - Okuduğu mesajlar kendi anahtarınla Claude'a gider
- **Image Finder:** Bir resmi tarif et, Claude onu kanalda bulsun.
  - Bulduğu mesajların bağlantıları
  - Kanaldaki resimlerin küçük kopyaları kendi anahtarınla Claude'a gider
- **Auto Translate:** Başka dillerdeki mesajlar, altında çevirisiyle.
  - Bir kişi, bir kanal ya da her şey
  - Kendi mesajların, göndermeden önce karşındakinin dilinde
  - Mesajın metni Google Çeviri'ye gider, adlar gitmez
- **Messages:** Silinen ve düzenlenen mesajlar yalnızca senin için okunur kalır.
  - Silinen mesajlar sohbette ve aranabilir bir listede işaretli
  - Düzenlenen bir mesajın önceki hâli; kaldırmak için sağ tıkla
  - Gönderi bağlantıları, videoları oynasın diye yeniden yazılır
  - Dışarıda bıraktığın kanallarda, sunucularda ya da kişilerde değil

### Kişiler ve ses

- **People:** Rol renkleri, kim tepki verdi, üye sayısı, saat dilimleri.
  - Bahsetmelerde, ses kanallarında ve tepki listesinde rol renkleri
  - Her tepkide tepki verenlerin küçük avatarları
  - Birini ilk ne zaman gördüğün ve eski adları
  - Birinin yerel saati mesajlarının yanında
- **Voice:** Ses kanalında kim var ve bunun için düğmeler.
  - Yetkin olan yerde kişileri taşı, sustur, sağırlaştır ya da bağlantısını kes
  - Herkesi bir anda taşı ya da sustur
  - Sahte sağırlaştırma, Beni taşıma
  - Kim geldi kim gitti günlüğü, Fluxer'ı kapatana kadar
- **Privacy:** Sessiz yazma, temiz bağlantılar, temiz resimler.
  - Başkaları “yazıyor…” görmez
  - Gönderdiğin bağlantılardan izleme parçaları çıkarılır
  - Yüklemeden önce resimlerden konum, kamera ve tarihler çıkarılır; rastgele dosya adları
- **Audit Log:** Bir sunucunun denetim kaydını oku, ara ve dışa aktar.
  - Kim, neyi, ne zaman ve neden yaptı; öncesi ve sonrasıyla
  - Kişiye, türe ve tarihe göre süz; dosya olarak kaydet
  - Yalnızca görmene izin verilen sunucularda

### Fluxer'ın kendisi

- **Menus:** Sağ tık seçeneklerini gizle, katla ya da yeniden adlandır.
  - Her satır: Göster, Diğer'de, Gizli ya da kendi verdiğin ad
  - Her menü için: kişi, mesaj, kanal, sunucu

Bir eklentinin daha yeni kopyası yalnızca **Güncellemeleri denetle** düğmesine bastığınızda ve yalnızca bu deponun listesindeki dosyanın tam olarak aynısıysa (SHA-256) gelir. Bir tarayıcı bunun ve kendi eklentileriniz için uzantının sayfasında bir anahtar daha ister: **Kullanıcı komut dosyalarına izin ver** (Allow user scripts).

### Kendi eklentilerin

Sizin veya başkalarının yazdığı eklentileri ekleyebilirsiniz: aG menüsü → **Eklenti mağazası** → **Kendi eklentilerin…** → **Eklenti dosyası ekle…**. Önce adını ve kodunu görürsünüz ve kapalı başlar. Böyle bir eklenti Fluxer'da gördüklerinizi okuyabilir, orada sizin adınıza davranabilir ve kendisi internete bağlanabilir; bu yüzden yalnızca güvendiğinizi ekleyin. Nasıl yapılacağını [PLUGINS.md](PLUGINS.md) (İngilizce) gösterir.

## Bilmekte fayda var

- **Messages** silinen ve düzenlenen mesajları yalnızca sizin için saklar. Birisi bir şeyi bir nedenle silmiş olabilir: özenli davranın. Kişileri, kanalları ve sunucuları hariç tutabilirsiniz.
- **Önizlemeleri düzelt** (kapalı) gönderdiğiniz X, Instagram, TikTok ve benzeri bağlantıları, video sohbette oynasın diye başkalarının işlettiği sitelerin (fxtwitter.com gibi) bağlantılarına çevirir.
- Fluxer sitesini her an değiştirebilir; o zaman bir eklenti güncellenene kadar çalışmayabilir. Eklenti kullanmak sizin seçiminizdir: Fluxer'ın koşullarına bakın.

## Verileri nerede saklar

Masaüstü uygulamasında: kullanıcı klasörünüzdeki `aGolden\aGoldenForFluxer` içinde `settings.json` dosyası. Tarayıcıda: uzantının kendi alanı. Ayarlar, favoriler, saklanan mesajlar, kendi eklentileriniz ve anahtarlarınız oradadır. Anahtarlar orada şifrelenmez; bilgisayar hesabınızı veya tarayıcı profilinizi kullanabilen biri onları okuyabilir.

**Ayarlar → Yedekle ve geri yükle** anahtarlar dışındaki her şeyi İndirilenler klasöründe tek bir dosyaya koyar.

## İnternet üzerinden ne gönderir

Kendiliğinden hiçbir şey. Aşağıdaki her yer siz izin verene kadar kapalıdır ve size bir kez daha sorulur:

| | | |
|---|---|---|
| **GIF siteleri** | GIPHY, Klipy, Imgur ve Reddit aradığın sözcükleri alır (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Çevirttiğin mesajların metnini alır, adlar olmadan (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Sorduğun mesajları ya da resimleri kendi anahtarınla alır (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Eklenti güncellemeleri** | GitHub, yalnızca eklenti mağazasında Güncellemeleri denetle'ye bastığında. | `raw.githubusercontent.com` |

Bir eklentinin Fluxer'da yaptığı şey (bir kanalın resimlerini okumak, denetim kaydını açmak, birini seste taşımak, emoji eklemek), siz istediğinizde veya açtığınız bir seçenek gerektirdiğinde, sizin adınıza bulunduğunuz Fluxer sunucusuna gider.

Ayarların, favorilerin ve anahtarların bu bilgisayarda kalır. Yapımcıya hiçbir şey gönderilmez; günlük, reklam ya da istatistik yoktur.

<a id="check"></a>

## Kendiniz kontrol edin

- **Kod** tümüyle burada: `extension/` tam olarak yüklediğiniz şeydir, `desktop/` onu masaüstü uygulamasına koyan kısımdır, `store/` eklenti mağazasının okuduğu şeydir.

- **GitHub tarafından oluşturulur:** GitHub Actions her sürümü bu koddan yapar ([`build.yml`](.github/workflows/build.yml)); hiçbir şey elle yüklenmez. Ayrıca [GitHub CLI](https://cli.github.com) ile kontrol edilen bir kaydı imzalar:

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 ve VirusTotal:** her sürüm dosyanın SHA-256 değerini ve taramasının bağlantısını verir.

## Kaldırma

**Ayarlar → Tehlikeli bölge → Her şeyi unut** sakladıklarını boşaltır. Sonra masaüstü uygulamasında: Fluxer'dan çıkın, `Remove from Fluxer.cmd` dosyasına çift tıklayın ve `aGolden\aGoldenForFluxer` klasörünü silin. Tarayıcıda: uzantılar sayfasında **Kaldır**a basın ve klasörü silin.

## Notlar

- Bir hobi projesi, olduğu gibi, garantisiz.
- GIF'ler [gifenc](https://github.com/mattdesl/gifenc), zip dosyaları [fflate](https://github.com/101arrowz/fflate) ile yapılır (ikisi de MIT); lisansları `extension/THIRD-PARTY.txt` içindedir.
- Hata mı buldunuz? [Sorun kaydı açın](../../issues/new/choose) (kişisel bilgi yazmayın). Güvenlik sorunu mu? Bkz. [SECURITY.md](.github/SECURITY.md). aG menüsünde **Ayarlar → Fikir öner veya hata bildir** bu sayfayı açar.

## Neler değişti

Bkz. [CHANGELOG.md](CHANGELOG.md) (İngilizce).

## Lisans

[MIT](LICENSE)
