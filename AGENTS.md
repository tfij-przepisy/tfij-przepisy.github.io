# Praca nad przepisami

Zasady obowiązują przy dodawaniu i poprawianiu każdego przepisu, także samodzielnych dodatków. Pisz po polsku. Edytuj `przepisy/<nazwa-dania>/przepis.md`. Zacznij od [szablonu](przepisy/szablon.md). Pliki w `dist/` generuje skrypt.

## Nagłówek

Po tytule podaj pięć pól z szablonu, każde w osobnym wierszu. Zachowaj pusty wiersz przed ilustracją.

- **Czas przygotowania** obejmuje aktywną pracę.
- **Czas oczekiwania** podaj oddzielnie. Wymień istotne etapy i ich czas, np. 12 h marynowania, 2 h gotowania lub 24 h wyrastania. Jeśli etapy się pokrywają, wyjaśnij to w krokach. Gdy nie trzeba czekać, wpisz `0 min`.
- **Porcje** określ konkretnie, np. „dla 2 osób” lub „4 pizze o średnicy ok. 26 cm”. Dopasuj wydajność do ilości składników i sposobu podziału w krokach.
- **Region** określa kuchnię, np. „Kuchnia włoska”, „Kuchnia meksykańska” lub „Tex-Mex”.
- **Rodzaj posiłku** to osobna kategoria, np. „Danie główne”, „Dodatek”, „Deser” lub „Napój”. Używaj spójnych nazw w całym zbiorze.

## Układ grafiki

Wzoruj się na [fajitas](przepisy/fajitas/przepis.md) i [spaghetti](przepisy/spaghetti-al-pomodoro/przepis.md). Po lewej stronie nagłówka są tytuł, kategorie, czasy, porcje i drukowanie. Po prawej jest jedna ilustracja. Na telefonie mała grafika pozostaje obok tytułu, a informacje poniżej mogą zająć całą szerokość.

- Zapisz obraz obok `przepis.md`. Pierwszy akapit po pięciu polach ma zawierać wyłącznie obraz, np. `![Pomidory z bazylią](pomidory.svg)`. Oddziel go pustymi wierszami. Komentarze i wstęp umieść dopiero po nim.
- W HTML obraz musi być bezpośrednim dzieckiem `.recipe-header` obok bloku z tytułem. Zachowaj proporcje. Duży obraz między nagłówkiem a składnikami lub metadane widoczne jako surowy tekst oznaczają błąd. Sprawdź wtedy nazwy pól i wersję generatora w działającym podglądzie.

## Składniki i kroki

- W `## Składniki` wymień wszystkie produkty wraz z ilościami i jednostkami. Oznacz dodatki opcjonalne.
- W numerowanych krokach `## Przygotowanie` powtórz ilość i jednostkę przy użyciu składnika, np. „Dodaj 3 ząbki czosnku i 2 łyżeczki słodkiej papryki”. Czytelnik na telefonie ma móc gotować bez wracania do listy.
- Gdy dzielisz składnik między kroki, podaj ilość w każdym z nich i sprawdź sumę. Przy doprawianiu do smaku zaznacz to w obu miejscach. Przy dodatkach z osobnych przepisów zachowaj linki w obu sekcjach i sprawdź również ich treść.
- Wskazówki są opcjonalne. Wskazówkę do konkretnej czynności wstaw w jej kroku jako wcięty cytat, jak w szablonie. Na końcu mogą zostać tylko uwagi ogólne.

## Linki między przepisami

Każdy przepis leży w `przepisy/<nazwa-katalogu>/przepis.md`. Z innego przepisu odsyłaj do niego przez `[Nazwa](../nazwa-katalogu/przepis.md)`. Używaj dokładnej nazwy katalogu, z zachowaniem wielkości liter. Generator tworzy względny adres `przepis-nazwa-katalogu.html`. W Markdownie nie wpisuj adresu HTML, ścieżki od `/`, adresu localhost ani ścieżki do `dist/`.

- W składnikach dodaj zwykłą pozycję z ilością. Podlinkuj nazwę dodatku.
- Powtarzaj link w treści kroku wszędzie tam, gdzie czytelnik może potrzebować przepisu na dodatek, również przy podaniu. Odmieniaj nazwę w zdaniu i zachowaj tę samą ścieżkę.
- Podaj, kiedy przygotować dodatek i ile go użyć. Nie twórz osobnego kroku z samym linkiem. Składniki i wykonanie dodatku opisuj wyłącznie w jego własnym pliku. Nie wstawiaj kopii do dania głównego, także w zwijanych blokach ani na wydruku.
- Po zmianie nazwy katalogu popraw wszystkie odwołania do niego.

Przykład z [fajitas](przepisy/fajitas/przepis.md) w skrócie

```md
## Składniki

- 4 porcje [guacamole](../guacamole/przepis.md)

## Przygotowanie

1. Podczas marynowania mięsa przygotuj [guacamole](../guacamole/przepis.md) dla 4 osób.
2. Rozdziel całe [guacamole](../guacamole/przepis.md) między 8 tortilli.
```

## Kontrola przed zakończeniem

1. Przeczytaj same kroki, a następnie porównaj je z listą składników. Sprawdź czasy, porcje, obie kategorie i położenie wskazówek.
2. Uruchom `yarn test` i `yarn build`. Sprawdź linki na wszystkich wygenerowanych stronach, również w menu i w tekście. Każdy lokalny odsyłacz powinien działać także po publikacji w podkatalogu GitHub Pages.
3. W aktualnym podglądzie z `yarn start` sprawdź układ nagłówka na komputerze i telefonie. Po zmianie generatora upewnij się, że oglądasz właściwy port i aktualną wersję strony.
4. Kliknij linki w składnikach, krokach i przy podaniu. Porównaj tytuły stron docelowych z oczekiwanymi. Sprawdź, czy link w składnikach otwiera przepis, a pole obok pozwala odhaczyć dodatek. Upewnij się, że strona dania nie powiela treści dodatku. Po poprawkach ponów kontrolę.
