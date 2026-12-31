# Praca nad przepisami

Zasady obowiązują przy dodawaniu i poprawianiu każdego przepisu, także samodzielnych dodatków. Pisz po polsku. Edytuj `przepisy/<nazwa-dania>/przepis.md`. Zacznij od [szablonu](przepisy/szablon.md). Pliki w `dist/` generuje skrypt.

## Nagłówek

Zacznij plik od nagłówka YAML między dwiema liniami `---`. Zachowaj nazwy pól i wcięcia z szablonu. Wartości tekstowe muszą być niepuste. Tylko `czas_oczekiwania` jest opcjonalny. Dla obu kategorii użyj dokładnych nazw ze [słowników](strona/generator/metadane.mjs). Nową kategorię dodaj najpierw do odpowiedniego słownika.

Pod nagłówkiem YAML, po pustym wierszu, wpisz `# Nazwa dania`. Wstęp i komentarze możesz umieścić zaraz po tytule.

- `czas_przygotowania` podaj łącznie, np. `ok. 1 h`. Wlicz pracę, pilnowanie potrawy i krótkie przerwy między czynnościami. Czasy poszczególnych czynności podawaj wyłącznie w krokach. W nagłówku pomiń rozbicie na etapy i dopiski typu „w tym 35 min gotowania”.
- `czas_oczekiwania` podaj tylko wtedy, gdy przerwa spełnia oba warunki. Po pierwsze, blokuje dalsze przygotowanie lub podanie dania i istotnie wydłuża cały proces. Po drugie, przez tę przerwę można zająć się czymś innym bez wracania do potrawy. Jeśli nie ma takiej przerwy, pomiń cały wiersz. Nie wpisuj `0 min`.
- `porcje` określ konkretnie, np. „dla 2 osób” lub „4 pizze o średnicy ok. 26 cm”. Dopasuj wydajność do ilości składników i sposobu podziału w krokach.
- `region` określa kuchnię, np. „Kuchnia włoska”, „Kuchnia meksykańska” lub „Tex-Mex”.
- `rodzaj_posilku` to osobna kategoria, np. „Danie główne”, „Dodatek”, „Deser” lub „Napój”. Używaj spójnych nazw w całym zbiorze.

### Jak szacować czas

- Przejdź przez wszystkie kroki od przygotowania składników do podania. Uwzględnij też czynności bez podanego czasu, np. krojenie, nagrzewanie sprzętu i nakładanie porcji.
- Przy pracy partiami uwzględnij liczbę partii i czas pełnego cyklu. Przy gofrach wlicz do przygotowania smarowanie płytek, nalewanie ciasta, pieczenie i zdejmowanie gofrów.
- Nie sumuj krótkich przerw. Jeśli po 3, 4 i kolejnych 3 minutach trzeba wrócić do garnka, całe 10 minut wlicz do przygotowania. Gdy przepis wymaga kilku długich przerw, podaj każdą osobno, np. pieczenie i studzenie brownie.
- Etapy równoległe licz tylko raz. W krokach wyjaśnij, co zrobić w tym samym czasie. Jeśli przez ostatnie 30 minut godzinnego marynowania przygotowujesz dodatki, pozostaje 30 minut oczekiwania. W kroku nadal podaj pełną godzinę marynowania.
- Sprawdź, czy suma przygotowania i oczekiwania odpowiada czasowi od rozpoczęcia pracy do podania. Przy każdym oczekiwaniu wskaż w krokach, kiedy zaczyna się przerwa i kiedy trzeba wrócić do pracy.
- Czasy w nagłówku podawaj orientacyjnie. Sumy zaokrąglaj, np. do 5 minut. Zamiast `35–36 min` napisz `ok. 35 min`. Używaj przedziałów, gdy różnica ma znaczenie dla planowania. Dokładniejsze czasy zostaw w krokach, gdy pomagają ustalić, kiedy dodać składnik lub sprawdzić wypieczenie.

## Układ grafiki

Wzoruj się na [fajitas](przepisy/fajitas/przepis.md) i [spaghetti](przepisy/spaghetti-al-pomodoro/przepis.md). Po lewej stronie nagłówka są tytuł, kategorie, czasy, porcje i drukowanie. Po prawej jest jedna ilustracja. Na telefonie mała grafika pozostaje obok tytułu, a informacje poniżej mogą zająć całą szerokość.

- Zapisz główną ilustrację obok `przepis.md`. W nagłówku YAML pod `ilustracja` wpisz z wcięciem dwóch spacji `plik` (sama nazwa z rozszerzeniem) i `opis` (tekst alternatywny). Nie powtarzaj ilustracji w treści. Dodatkowe zdjęcia umieszczaj w Markdownie przy odpowiednich krokach.
- W HTML obraz musi być bezpośrednim dzieckiem `.recipe-header` obok bloku z tytułem. Zachowaj proporcje. Powtórzona ilustracja główna lub metadane widoczne jako surowy tekst oznaczają błąd. Sprawdź wtedy nazwy pól i wersję generatora w działającym podglądzie.

## Składniki i kroki

- W `## Składniki` podaj ilość i jednostkę każdego produktu, także dodatków opcjonalnych. Oznacz, które dodatki można pominąć. Nie używaj określeń „na oko”, „trochę” ani „według uznania” zamiast ilości.
- W numerowanych krokach `## Przygotowanie` powtórz ilość i jednostkę przy użyciu składnika, np. „Dodaj 3 ząbki czosnku i 2 łyżeczki słodkiej papryki”. Czytelnik na telefonie ma móc gotować bez wracania do listy.
- Gdy dzielisz składnik między kroki, podaj ilość w każdym z nich i sprawdź sumę. Przy dodatkach z osobnych przepisów zachowaj linki w obu sekcjach i sprawdź również ich treść.
- „Do smaku” stosuj wyjątkowo, gdy ilość zależy od smaku potrawy. Na liście składników i w kroku podaj, od jakiej ilości zacząć. W kroku wyjaśnij, kiedy spróbować potrawy i po czym poznać, że warto ją doprawić. Przykładowo „Jeśli sos jest zbyt kwaśny, dodaj 1 łyżeczkę miodu, wymieszaj i spróbuj ponownie” lub „Jeśli zupa jest za mało słona, dodaj szczyptę soli, wymieszaj i spróbuj ponownie”.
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

1. Przeczytaj same kroki, a następnie porównaj je z listą składników. Sprawdź, czy przy każdym składniku wiadomo, ile go użyć, a przy doprawianiu „do smaku” również kiedy i dlaczego. Sprawdź czasy, porcje, obie kategorie i położenie wskazówek.
2. Uruchom `yarn test` i `yarn build`. Sprawdź linki na wszystkich wygenerowanych stronach, również w menu i w tekście. Każdy lokalny odsyłacz powinien działać także po publikacji w podkatalogu GitHub Pages.
3. W aktualnym podglądzie z `yarn start` sprawdź układ nagłówka na komputerze i telefonie. Po zmianie generatora upewnij się, że oglądasz właściwy port i aktualną wersję strony.
4. Kliknij linki w składnikach, krokach i przy podaniu. Porównaj tytuły stron docelowych z oczekiwanymi. Sprawdź, czy link w składnikach otwiera przepis, a pole obok pozwala odhaczyć dodatek. Upewnij się, że strona dania nie powiela treści dodatku. Po poprawkach ponów kontrolę.
