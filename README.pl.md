<!-- source-sha256: 4a132e334a4f33d79bfea2b3a467315651b01e5bea079f28baa6e3a3af5a7e87 -->

<p align="center"><img src="docs/screenshots/banner.png" alt="aGolden for Fluxer" width="100%"></p>

# aGolden for Fluxer

Wtyczki do Fluxera w jego aplikacji na komputer i w Twojej przeglądarce: większy wybór GIF-ów, przeglądarka multimediów, tłumaczenie, streszczenia czatu, emoji i naklejki ze wszystkich Twoich serwerów w jednym miejscu, narzędzia serwerowe i zabawne GIF-y. Złoty przycisk aG obok pola wiadomości otwiera menu.

Darmowe i open source. GitHub buduje plik do pobrania z kodu w tym repozytorium i możesz to sam sprawdzić (zobacz [Sprawdź to samodzielnie](#check)).

**Wszystko jest wyłączone, dopóki tego nie włączysz.** Nie jest tworzone ani popierane przez Fluxera.

## Języki

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

15 języków: menu, sklep z wtyczkami i strona ustawień. Własne ekrany wtyczek są na razie po angielsku. Wszystko poza angielskim przetłumaczyła AI, więc jakiś wiersz może brzmieć trochę sztywno: poprawki mile widziane (otwórz zgłoszenie).

## Specjalne podziękowania

- **Leyley** ([@ThatGirlLeyley](https://github.com/ThatGirlLeyley)): human brain, testing & ideas
- **ryuuko-kryoto** ([@ryuuko-kryoto](https://github.com/ryuuko-kryoto)): human brain, testing & ideas
- **licorecoil** ([@licorecoil](https://github.com/licorecoil)): human brain, testing & ideas
- **paranoid.K** ([@ParanoidKryoTo](https://github.com/ParanoidKryoTo)): human brain, testing & ideas

## Podgląd

<table>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-store.png"><img src="docs/screenshots/fluxer-store.png" width="420" alt="Sklep z wtyczkami"></a><br><b>Sklep z wtyczkami</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-plugins.png"><img src="docs/screenshots/fluxer-plugins.png" width="420" alt="Wtyczki"></a><br><b>Wtyczki</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-start.png"><img src="docs/screenshots/fluxer-start.png" width="420" alt="Pierwsze kroki"></a><br><b>Pierwsze kroki</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-settings.png"><img src="docs/screenshots/fluxer-settings.png" width="420" alt="Ustawienia"></a><br><b>Ustawienia</b></td></tr>
<tr><td align="center" valign="top"><a href="docs/screenshots/fluxer-home.png"><img src="docs/screenshots/fluxer-home.png" width="420" alt="Start"></a><br><b>Start</b></td><td align="center" valign="top"><a href="docs/screenshots/fluxer-page.png"><img src="docs/screenshots/fluxer-page.png" width="420" alt="Gdzie może łączyć się z internetem"></a><br><b>Gdzie może łączyć się z internetem</b></td></tr>
</table>

<a id="install"></a>

## Instalacja

Działa w **aplikacji Fluxer na Windows** oraz w **Chrome, Edge, Brave, Operze i Vivaldi** na komputerze (Chromium 120 lub nowszy). Jeden plik do pobrania dla obu. Nie działa w Firefoksie ani w aplikacji na telefon, a w aplikacji na Maca i Linuksa nie było sprawdzane.

Pobierz **`aGolden-for-Fluxer-….zip`** z [najnowszego wydania](https://github.com/SirGoldenTaco/agoldenforfluxer-public/releases/latest) i rozpakuj do folderu, który zachowasz.

### W aplikacji Fluxer (Windows)

1. Zamknij Fluxera: kliknij prawym przyciskiem jego ikonę obok zegara i wybierz Zakończ.
2. Kliknij dwukrotnie `Install in Fluxer.cmd` w tym folderze. Windows może najpierw zapytać, bo plik pochodzi z internetu; to zwykły tekst, więc możesz go przeczytać przed uruchomieniem.
3. Otwórz lub odśwież Fluxera i naciśnij złoty przycisk aG obok pola wiadomości. **Pierwsze kroki** pozwala wybrać, co chcesz.

Aktualizacja Fluxera wyjmuje wtyczki. `Open Fluxer with plugins.cmd` wkłada je z powrotem i otwiera Fluxera: utwórz do niego skrót i otwieraj nim Fluxera. Plik jest w `aGolden\aGoldenForFluxer` w Twoim folderze użytkownika. Albo włącz **Wkładaj wtyczki z powrotem po aktualizacji Fluxera** w **Ustawienia**, w menu aG. `Install in Fluxer.cmd` zapyta cię o to raz.

Pliki samego Fluxera zostają bez zmian: tylko `app.asar` ma inną nazwę, dopóki wtyczki są włożone.

### W aplikacji na komputer ręcznie, bez plików .cmd (Windows)

1. Zamknij Fluxera: kliknij prawym przyciskiem jego ikonę obok zegara i wybierz Zakończ.
2. Utwórz folder `aGolden\aGoldenForFluxer` w swoim folderze użytkownika i skopiuj do niego wszystko z rozpakowanego folderu.
3. Wklej `%LOCALAPPDATA%\fluxer_desktop\current\resources` w pasku adresu Eksploratora plików i skopiuj folder `app` z folderu `desktop` pobranego pliku do folderu, który się otworzy. Jeśli jest tam już folder `app`, przerwij: używa go inny dodatek.
4. W tym samym folderze zmień nazwę pliku `app.asar` na `_app.asar`, a folderu `app.asar.unpacked` na `_app.asar.unpacked`.
5. Otwórz lub odśwież Fluxera i naciśnij złoty przycisk aG obok pola wiadomości. **Pierwsze kroki** pozwala wybrać, co chcesz.

Po aktualizacji Fluxera zamknij go i powtórz kroki 3 i 4. Aby wyjąć wtyczki ręcznie: zamknij Fluxera, usuń ten folder `app` i przywróć `_app.asar` i `_app.asar.unpacked` ich dawne nazwy.

### W przeglądarce

1. Otwórz `chrome://extensions` (Edge: `edge://extensions`) i włącz **Tryb dewelopera**.
2. Naciśnij **Załaduj rozpakowane** i wybierz folder, w którym jest `manifest.json`.
3. Otwórz lub odśwież Fluxera i naciśnij złoty przycisk aG obok pola wiadomości. **Pierwsze kroki** pozwala wybrać, co chcesz.

Działa na fluxer.com. Dla własnego serwera Fluxera: kliknij prawym ikonę rozszerzenia → Opcje → **Dodaj własny serwer**; przeglądarka najpierw zapyta.

Aktualizacja: zrób to samo z nową wersją (w przeglądarce: rozpakuj ją do tego samego folderu i naciśnij ⟳ na stronie rozszerzeń). Twoje ustawienia zostają.

## Wtyczki

W sklepie w menu jest 26 wtyczek. Są już w pobranym pliku, więc dodanie nie wymaga internetu, a każda zaczyna z wyłączonymi opcjami.

### Obrazy i GIF-y

- **GIF Picker:** Większe okno wyboru GIF-ów.
  - GIF-y Fluxera, GIPHY, Klipy, Imgur i Reddit, po jednym rzędzie na stronę (GIPHY, Klipy i Imgur z Twoim darmowym kluczem)
  - Ulubione z folderami, ile chcesz; kopia i przywracanie
  - Ostatnio wysłane, suwak rozmiaru, poziom bezpieczeństwa treści
  - Opisz GIF, którego szukasz (Claude, z Twoim kluczem)
- **Media Viewer:** Każdy obraz, GIF, film i plik z kanału lub serwera w jednej siatce.
  - Filtruj według rodzaju, osoby lub słów; od najstarszych lub najnowszych
  - Sterowanie i klawisze wideo; awatary i banery w pełnym rozmiarze
  - Opisz obraz, aby go znaleźć (Claude, z Twoim kluczem)
- **Reverse:** GIF odtwarzany od tyłu albo do przodu i z powrotem.
- **PetPet:** GIF z ręką głaszczącą czyjś awatar lub obraz.
- **TomaTomato:** Pomidory rzucane w czyjś awatar lub obraz.
- **Bonk:** Drewniany młotek uderza w czyjś awatar lub obraz.
- **Slap:** Ogromny policzek wierzchem dłoni dla czyjegoś awatara lub obrazu.
- **Jail:** Więzienne kraty opadają na czyjś awatar lub obraz.
- **Party:** Czyjś awatar lub obraz podskakuje we wszystkich kolorach z konfetti.
- **Speech Bubble:** Mem z dymkiem: przezroczysty dymek wycięty z obrazu.
- **Triggered:** Czyjś awatar lub obraz trzęsie się nad czerwonym paskiem TRIGGERED.
- **Spin:** Czyjś awatar lub obraz, wycięty w koło, kręci się w pętli.
- **Wanted:** Stary list gończy z czyimś awatarem lub obrazem.
- **RIP:** Czyjś awatar lub obraz na nagrobku.

### Emoji i naklejki

- **Emoji:** Emoji ze wszystkich serwerów w jednym oknie.
  - Wszystkie serwery na jednym pasku, ulubione z folderami, ostatnio używane
  - Szukanie na wszystkich Twoich serwerach
  - Dodaj emoji do serwera, którym zarządzasz, ze sprawdzeniem nazwy i wolnych miejsc
- **Stickers:** Naklejki ze wszystkich serwerów w jednym oknie.
  - Ulubione z folderami, szukanie na wszystkich Twoich serwerach
  - Dodaj naklejkę do serwera, którym zarządzasz
- **Emoji Downloader:** Zapisz emoji i naklejki serwera.
  - Kliknij prawym przyciskiem emoji, reakcję lub naklejkę, aby zapisać
  - Cały serwer w jednym pliku zip

### Czat

- **Chat Summary:** Claude streszcza czat od Twojej ostatniej wiadomości.
  - Widzisz to tylko Ty
  - Od wiadomości do teraz, w częściach, albo ostatnie godziny
  - Czytane wiadomości trafiają do Claude z Twoim kluczem
- **Image Finder:** Opisz obraz, a Claude znajdzie go na kanale.
  - Linki do znalezionych wiadomości
  - Małe kopie obrazów z kanału trafiają do Claude z Twoim kluczem
- **Auto Translate:** Wiadomości w innych językach, przetłumaczone pod spodem.
  - Osoba, kanał albo wszystko
  - Twoje wiadomości w czyimś języku, zanim je wyślesz
  - Tekst wiadomości trafia do Tłumacza Google, bez imion
- **Messages:** Usunięte i edytowane wiadomości pozostają czytelne, tylko dla Ciebie.
  - Usunięte wiadomości zaznaczone na czacie i na liście z wyszukiwaniem
  - Co było w wiadomości przed edycją; prawy przycisk, aby to odrzucić
  - Linki do postów są zmieniane tak, by ich filmy się odtwarzały
  - Nie na kanałach, serwerach ani dla osób, które pominiesz

### Ludzie i głos

- **People:** Kolory ról, kto zareagował, liczba członków, strefy czasowe.
  - Kolory ról we wzmiankach, na kanałach głosowych i na liście reakcji
  - Małe awatary przy każdej reakcji: kto zareagował
  - Kiedy pierwszy raz widziano daną osobę i jakie miała nazwy
  - Czyjś czas lokalny obok wiadomości
- **Voice:** Kto jest na Twoim kanale głosowym, z przyciskami do zarządzania.
  - Przenoś, wyciszaj, ogłuszaj lub rozłączaj osoby tam, gdzie możesz
  - Przenieś lub wycisz wszystkich naraz
  - Fałszywe ogłuszenie, Nie przenoś mnie
  - Dziennik wejść i wyjść, do zamknięcia Fluxera
- **Privacy:** Ciche pisanie, czyste linki, czyste obrazy.
  - Inni nie widzą „pisze…”
  - Elementy śledzące są usuwane z wysyłanych linków
  - Miejsce, aparat i daty są usuwane z obrazów przed wysłaniem; losowe nazwy plików
- **Audit Log:** Dziennik zdarzeń serwera do czytania, przeszukiwania i eksportu.
  - Kto co zrobił, kiedy i dlaczego, z wartościami przed i po
  - Filtruj według osoby, rodzaju i daty; zapisz do pliku
  - Tylko na serwerach, gdzie możesz go widzieć

### Sam Fluxer

- **Menus:** Ukryj, zwiń lub zmień nazwy opcji prawego przycisku.
  - Każda pozycja: Pokaż, W Więcej, Ukryta lub własna nazwa
  - Dla każdego menu: osoba, wiadomość, kanał, serwer

Nowsza kopia wtyczki przychodzi tylko po naciśnięciu **Sprawdź aktualizacje** i tylko wtedy, gdy jest dokładnie plikiem z listy tego repozytorium (SHA-256). Przeglądarka wymaga do tego i do własnych wtyczek jeszcze jednego przełącznika, **Zezwalaj na skrypty użytkownika** (Allow user scripts) na stronie rozszerzenia.

### Twoje własne wtyczki

Możesz dodać wtyczki napisane przez Ciebie lub innych: menu aG → **Sklep z wtyczkami** → **Twoje własne wtyczki…** → **Dodaj plik wtyczki…**. Najpierw widzisz nazwę i kod, a wtyczka zaczyna wyłączona. Taka wtyczka może czytać to, co widzisz w Fluxerze, działać tam w Twoim imieniu i sama łączyć się z internetem, więc dodawaj tylko to, czemu ufasz. [PLUGINS.md](PLUGINS.md) (po angielsku) pokazuje, jak ją zrobić.

## Warto wiedzieć

- **Messages** zachowuje usunięte i edytowane wiadomości, tylko dla Ciebie. Ktoś mógł coś usunąć z jakiegoś powodu: podchodź do tego z szacunkiem. Możesz pominąć osoby, kanały i serwery.
- **Napraw podglądy** (wyłączone) zamienia wysyłane linki do X, Instagrama, TikToka i podobnych na linki stron prowadzonych przez inne osoby (np. fxtwitter.com), żeby film odtwarzał się na czacie.
- Fluxer może w każdej chwili zmienić swoją stronę; wtyczka może wtedy przestać działać do czasu aktualizacji. Używanie dodatków to Twój wybór: sprawdź warunki Fluxera.

## Gdzie przechowuje dane

W aplikacji na komputer: plik `settings.json` w `aGolden\aGoldenForFluxer` w Twoim folderze użytkownika. W przeglądarce: własna pamięć rozszerzenia. Są tam ustawienia, ulubione, zachowane wiadomości, Twoje własne wtyczki i Twoje klucze. Klucze nie są tam szyfrowane, więc ktoś, kto może używać Twojego konta na komputerze lub profilu przeglądarki, mógłby je odczytać.

**Ustawienia → Kopia i przywracanie** zapisuje wszystko oprócz kluczy w jednym pliku w Pobranych.

## Co wysyła przez internet

Samo z siebie nic. Każde miejsce poniżej jest wyłączone, dopóki na nie nie pozwolisz, a zostaniesz zapytany jeszcze raz:

| | | |
|---|---|---|
| **Strony z GIF-ami** | GIPHY, Klipy, Imgur i Reddit dostają słowa, których szukasz (GIF Picker). | `*.giphy.com`, `api.klipy.com`, `static.klipy.com`, `api.imgur.com`, `i.imgur.com`, `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `external-preview.redd.it` |
| **Google Translate** | Dostaje tekst tłumaczonych wiadomości, bez imion (Auto Translate). | `translate.googleapis.com` |
| **Claude** | Dostaje wiadomości lub obrazy, o które pytasz, z Twoim kluczem (Chat Summary, Image Finder, Media Viewer, GIF Picker). | `api.anthropic.com` |
| **Aktualizacje wtyczek** | GitHub, tylko gdy naciśniesz Sprawdź aktualizacje w sklepie z wtyczkami. | `raw.githubusercontent.com` |

To, co wtyczka robi we Fluxerze (czyta obrazy z kanału, otwiera dziennik zdarzeń, przenosi kogoś na kanale głosowym, dodaje emoji), trafia w Twoim imieniu do serwera Fluxera, na którym jesteś, gdy o to poprosisz albo gdy potrzebuje tego włączona opcja.

Twoje ustawienia, ulubione i klucze zostają na tym komputerze. Nic nie trafia do autora i nie ma dzienników, reklam ani statystyk.

<a id="check"></a>

## Sprawdź to samodzielnie

- **Kod** jest tu w całości: `extension/` to dokładnie to, co ładujesz, `desktop/` to część, która wkłada je do aplikacji na komputer, `store/` to, co czyta sklep z wtyczkami.

- **Budowane przez GitHub:** GitHub Actions tworzy każde wydanie z tego kodu ([`build.yml`](.github/workflows/build.yml)); nic nie jest wgrywane ręcznie. Podpisuje też zapis, który sprawdza [GitHub CLI](https://cli.github.com):

```
gh attestation verify aGolden-for-Fluxer-*.zip -R SirGoldenTaco/agoldenforfluxer-public
```

- **SHA-256 i VirusTotal:** każde wydanie podaje SHA-256 pliku i link do skanu.

## Usuwanie

**Ustawienia → Strefa zagrożenia → Zapomnij wszystko** czyści to, co przechowuje. Potem w aplikacji na komputer: zamknij Fluxera, kliknij dwukrotnie `Remove from Fluxer.cmd` i usuń folder `aGolden\aGoldenForFluxer`. W przeglądarce: naciśnij **Usuń** na stronie rozszerzeń i usuń folder.

## Uwagi

- Projekt hobbystyczny, taki jaki jest, bez gwarancji.
- GIF-y powstają dzięki [gifenc](https://github.com/mattdesl/gifenc), a pliki zip dzięki [fflate](https://github.com/101arrowz/fflate) (oba MIT); licencje są w `extension/THIRD-PARTY.txt`.
- Masz błąd? [Otwórz zgłoszenie](../../issues/new/choose) (bez danych osobowych). Problem z bezpieczeństwem? Zobacz [SECURITY.md](.github/SECURITY.md). W menu aG **Ustawienia → Zaproponuj pomysł lub zgłoś błąd** otwiera tę stronę.

## Co się zmieniło

Zobacz [CHANGELOG.md](CHANGELOG.md) (po angielsku).

## Licencja

[MIT](LICENSE)
