# Moje przepisy

Każde danie ma własny katalog w [przepisy/](przepisy/) z plikiem `przepis.md` oraz ilustracją lub zdjęciem potrawy.

```text
przepisy/
├── szablon.md
└── spaghetti-al-pomodoro/
    ├── przepis.md
    └── pomidory.svg
```

Na stronie głównej znajdziesz alfabetyczny spis przepisów z ilustracjami i kategoriami. Po otwarciu przepisu możesz wybrać inne danie z lewego menu lub użyć przycisku ☰ na telefonie. Kliknij „Moje przepisy”, żeby wrócić do spisu.

Kliknij rodzaj posiłku pod tytułem przepisu, np. „Danie główne”, żeby zobaczyć wszystkie przepisy tego rodzaju. Link „Wszystkie przepisy” prowadzi z powrotem do pełnego spisu. Generator tworzy osobny spis dla każdego rodzaju posiłku, który ma przynajmniej jeden przepis.

## Jak działa strona na GitHub Pages

GitHub Pages udostępnia wyłącznie statyczne pliki z `dist/`. Po wysłaniu zmian do `main` [GitHub Actions](.github/workflows/pages.yml) uruchamia testy i generator w Node.js. Generator zamienia pliki `przepis.md` na HTML, wstawia spis przepisów do każdej strony i kopiuje grafiki, style, fonty oraz skrypt do obsługi strony w przeglądarce.

Generator, testy i serwer podglądu znajdziesz w [strona/generator/](strona/generator/). Style, skrypt przeglądarkowy i wspólne ikony są w [strona/zasoby/](strona/zasoby/).

Na hostingu nie trzeba uruchamiać serwera Node.js. Polecenie `yarn start` służy wyłącznie do lokalnego podglądu. Możesz [skonfigurować publikację](#pierwsza-publikacja-na-github-pages) i edytować przepisy bezpośrednio na GitHubie bez instalowania czegokolwiek na komputerze.

## Podgląd lokalny

Jeśli masz już Yarn Classic, uruchom w katalogu projektu jedno polecenie.

```sh
yarn start
```

Na nowym komputerze wystarczy [Node.js 24 LTS](https://nodejs.org/) z dołączonym Corepack. Użyj wtedy `corepack yarn start`. Corepack pobierze wersję Yarn wskazaną w `package.json` (1.22.22).

Przy pierwszym uruchomieniu Yarn sam pobierze zależności, więc potrzebujesz połączenia z internetem. Potem podgląd działa również offline. Otwórz adres z terminala, zwykle [http://127.0.0.1:4321/](http://127.0.0.1:4321/). Jeśli port jest zajęty, skrypt wybierze inny. Podgląd jest dostępny tylko na tym komputerze.

Po zapisaniu zmian w Markdownie odśwież stronę w przeglądarce. Po zmianie generatora `yarn start` automatycznie uruchomi podgląd ponownie. Sprawdź aktualny adres w terminalu. Jeśli usuniesz lub zmienisz nazwę właśnie oglądanego pliku, wróć na stronę główną. Zatrzymaj serwer przez Ctrl+C.

## Nowy przepis

1. Utwórz katalog, np. `przepisy/pierogi-ruskie/`. Skopiuj do niego [przepisy/szablon.md](przepisy/szablon.md) pod nazwą `przepis.md`.
2. Uzupełnij nagłówek YAML na początku pliku, między dwiema liniami `---`. Zachowaj wcięcia z szablonu. Jeśli wartość zawiera dwukropek ze spacją lub znak `#`, ujmij ją w cudzysłów.
   - Wybierz `region` i `rodzaj_posilku` ze [słowników kategorii](strona/generator/metadane.mjs). Nowy region dopisz do listy `region`. Nowy rodzaj posiłku dodaj do `mealTypes` razem z tytułem spisu i unikalną nazwą pliku HTML.
   - W polu `czas_przygotowania` podaj łączny czas pracy wraz z krótkimi przerwami. Czasy poszczególnych czynności wpisz w krokach.
   - Pole `czas_oczekiwania` zostaw tylko wtedy, gdy dany etap istotnie wydłuża czas do podania i pozwala na dłużej odejść od potrawy bez doglądania jej, np. podczas wyrastania ciasta. Etapy równoległe licz tylko raz. Jeśli nie ma takiej przerwy, usuń cały wiersz.
   - W polu `porcje` podaj wydajność, np. „dla 2 osób” albo „4 pizze o średnicy ok. 26 cm”.
   - Uzupełnij [dane ilustracji](#ilustracje-i-zdjęcia) w polu `ilustracja`.
3. Pod nagłówkiem YAML wpisz tytuł po `#`. Ten tytuł pojawi się w spisie i w menu. Nazwa katalogu decyduje o adresie przepisu.
4. Zostaw pusty wiersz po tytule i uzupełnij obie listy zgodnie z [zasadami pisania przepisów](AGENTS.md). W krokach powtórz ilości z listy składników. Przy podziale składnika podaj, ile zużywasz za każdym razem.
5. Wskazówki są opcjonalne. Cytat z poradą do konkretnego kroku wstaw bezpośrednio pod nim, z wcięciem do poziomu tekstu kroku. Przykład znajdziesz w szablonie.
6. Odśwież podgląd. Menu aktualizuje się automatycznie.

W sekcji `## Składniki` wpisuj składniki od myślników. Podczas gotowania możesz odhaczać całe wiersze. Zaznaczenia są tymczasowe. W sekcji `## Przygotowanie` użyj listy numerowanej. Podział na mniejsze grupy zrobisz nagłówkami trzeciego poziomu, np. `### Ciasto` i `### Farsz`.

[Spaghetti al pomodoro](przepisy/spaghetti-al-pomodoro/przepis.md) jest przykładem. Możesz edytować przepis albo usunąć cały jego katalog. Sam szablon znajduje się poza spisem.

### Linki i dodatki z osobnych przepisów

Z katalogu jednego dania odsyłaj do drugiego przez `[Guacamole](../guacamole/przepis.md)`. W zdaniu to zwykły link. Generator zamienia ścieżkę na `przepis-guacamole.html` względem bieżącej strony, dzięki czemu odsyłacz działa również w podkatalogu GitHub Pages.

W [fajitas](przepisy/fajitas/przepis.md) każdy dodatek ma własny przepis. W składnikach wpisz ilość i podlinkuj nazwę. Powtórz link w krokach przygotowania i podania. Składniki i kroki samego dodatku pozostają na jego stronie.

```md
## Składniki

- 4 porcje [guacamole](../guacamole/przepis.md)

## Przygotowanie

1. Podczas marynowania mięsa przygotuj [guacamole](../guacamole/przepis.md) dla 4 osób.
2. Rozdziel całe [guacamole](../guacamole/przepis.md) między 8 tortilli.
```

### Ilustracje i zdjęcia

Zapisz główną ilustrację obok `przepis.md`. W nagłówku YAML podaj samą nazwę pliku z rozszerzeniem oraz krótki opis tego, co widać na obrazku.

```yaml
ilustracja:
  plik: pomidory.svg
  opis: Pomidory z bazylią
```

Generator użyje ilustracji obok tytułu i w spisie przepisów. Opis posłuży jako tekst alternatywny. Nie wstawiaj ponownie tej samej ilustracji pod tytułem. Dodatkowe zdjęcia wstawiaj w Markdownie, np. `![Wyrośnięte ciasto](ciasto.jpg)` przy odpowiednim kroku.

Generator kopiuje z katalogu dania wszystkie obrazy SVG, JPG, JPEG, PNG, WebP, AVIF i GIF. Różne przepisy mogą mieć pliki o tej samej nazwie.

## Pierwsza publikacja na GitHub Pages

1. Utwórz puste publiczne repozytorium na GitHubie i połącz z nim projekt. W IntelliJ możesz użyć opcji **Git → Manage Remotes** i dodać adres repozytorium pod nazwą `origin`.
2. Zrób commit plików projektu, w tym `.github/workflows/pages.yml` i `yarn.lock`. Pomiń pliki IDE, `dist/` i `node_modules/`. Wypchnij gałąź `main`.
3. Na GitHubie przejdź do **Settings → Pages → Build and deployment → Source** i wybierz **GitHub Actions**. Opcja **Deploy from a branch** pominęłaby generator przepisów.
4. W **Actions → Publikacja przepisów → Run workflow** uruchom publikację z `main`. Pierwszy automatyczny przebieg może się nie udać, jeśli Pages było jeszcze wyłączone. Po udanym wdrożeniu znajdziesz adres w **Settings → Pages**.

Każdy kolejny push do `main` automatycznie uruchomi testy, zbuduje stronę i opublikuje zawartość `dist/`. Po dodaniu przepisu wyślij jego katalog. W edytorze GitHuba możesz od razu utworzyć plik o ścieżce `przepisy/pierogi-ruskie/przepis.md`.

Strona i publiczne repozytorium są dostępne dla każdego. Strony zawierają prośbę do wyszukiwarek o pominięcie ich w indeksie (`noindex`). To nie ogranicza dostępu. Publikuj tylko własne lub sprawdzone pliki, ponieważ Markdown może zawierać HTML.

[Dokumentacja GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Sprawdzenie generatora

Uruchom `yarn test` oraz `yarn build`. Oba polecenia sprawdzają nagłówki YAML wszystkich przepisów. Generator zgłosi błąd z nazwą pliku, jeśli brakuje wymaganego pola, pole jest puste, nieznane lub powtórzone albo kategoria nie występuje w słowniku. Jeśli korzystasz z Corepack, użyj `corepack yarn test` i `corepack yarn build`. Budowanie odtwarza katalog `dist/` od zera. Przepisy edytuj zawsze w `przepisy/`.
