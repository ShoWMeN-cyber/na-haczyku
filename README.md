# Na haczyku

Polska gra wędkarska 3D na komputer i telefon. Otwórz `index.html` w przeglądarce z obsługą WebGL i wybierz **Rozpocznij wyprawę**. Postępy zapisują się w przeglądarce na danym urządzeniu.

## Jak wrzucić grę na GitHub

1. Rozpakuj paczkę na komputerze. Utwórz na GitHubie repozytorium, na przykład `na-haczyku`. Przy bezpłatnym planie wybierz repozytorium publiczne, aby skorzystać z GitHub Pages.
2. W repozytorium wybierz **Add file → Upload files**. W pustym repozytorium możesz też kliknąć **uploading an existing file**. Przeciągnij rozpakowaną zawartość tak, żeby `index.html` i `README.md` leżały w katalogu głównym. Zatwierdź pliki na gałęzi `main`.
3. W **Settings → Pages** wybierz **Deploy from a branch**, następnie **main** i **/(root)**. Kliknij **Save**.
4. Po zakończeniu publikacji otwórz adres gry wyświetlony w **Settings → Pages**. Tego samego linku można użyć na telefonie.

Szczegóły konfiguracji znajdziesz w [dokumentacji GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Język i sterowanie wędką

W menu głównym dotknij **Polski** albo **English**. Gra pamięta wybór na tym urządzeniu. Na telefonie użyj przycisku **Schowaj wędkę** lub **Wyjmij wędkę**. Na komputerze działa też **R**. Podczas brania i holu dokończ połów.

From the main menu, select **English**. Tap **Stow rod** or **Take out rod** on a phone, or press **R** on a keyboard. Select **Map → Whole area** to see the trail around the lake.

## Pierwsza wyprawa

- Grasz z perspektywy pierwszej osoby na brzegu, w łodzi, na rowerze i w gospodzie.
- **P** lub przycisk aparatu zapisuje zdjęcie JPG bez interfejsu. Schowaj wędkę, jeśli chcesz uchwycić krajobraz.

- **WASD** lub drążek dotykowy poruszają postacią. Na komputerze sam ruch myszy nad sceną obraca kamerę. Przytrzymaj **Alt**, aby przesunąć kursor do przycisków bez obracania widoku. Klawisz **L** pozwala rozglądać się bez ograniczenia krawędzią ekranu w obsługujących to przeglądarkach. **Esc** zwalnia kursor. Na telefonie przeciągnij palcem po scenie.
- Stań blisko wody, na końcu pomostu lub w łódce. Kiedy zobaczysz na wodzie jasny okrąg, możesz zarzucić. Komunikat **Celuj w wodę** oznacza, że trzeba podejść bliżej brzegu, zmienić kierunek lub odległość rzutu.
- **Kładki w trzcinach** są oznaczone na mapie literami A–D. Na każdym jeziorze możesz dojść do nich od brzegu lub wybrać na mapie przycisk Przejdź.
- Stare kombi z placu kosztuje 2500 zł. Po wyjściu postać staje obok auta. W czasie deszczu i nocą na dworze spotkasz mniej ludzi.
- **Spławik** ma osobny podgląd od chwili, gdy wpadnie do wody. Dotknij okienka lub naciśnij **Z**, żeby zmienić powiększenie. Kiedy antenka zniknie pod wodą, zatnij. Przy spinningu po braniu puść zwijanie i naciśnij je ponownie.
- **Spacja**, kliknięcie w widok jeziora albo główny przycisk pozwala zarzucić i zaciąć. Podczas holu przytrzymuj i puszczaj zwijanie, żeby utrzymać wskaźnik w ruchomym zielonym polu. Gatunki mają pięć poziomów trudności.
- **M** otwiera mapę. Przesuwaj ją i zmieniaj skalę. Polna droga, grobla albo górska ścieżka prowadzi dookoła całego jeziora. Wybierz **Prowadź pieszo**, żeby zobaczyć drogę do domu rybaka, gospody lub osady.
- W gospodzie wybierz **Usiądź z wędkarzami**, wskaż rozmówcę i zapytaj **Gdzie biorą?**. Miejsce możesz zaznaczyć na mapie i na wodzie. Wskazówka obowiązuje do końca bieżącej pory żerowania.
- W domu rybaka kupisz składak za **240 zł**. Na zewnątrz wsiadaj i zsiadaj klawiszem **B** albo przyciskiem. Na placu w osadzie od **18:00** do północy odbywa się potańcówka.
- Brzozowe jest dostępne od początku. Trzcinowe otwiera się po rozliczeniu **2 zleceń** i uzbieraniu **450 zł**. Głębokie wymaga **4 zleceń** i **1200 zł**. Po odblokowaniu jeziora pieniądze zostają w portfelu.

## Grafika i animacje

Gra zawiera 30 twarzy. Przy jednym jeziorze każda z 27 postaci, wliczając gracza, ma inną twarz. Część twarzy pojawia się ponownie w innych miejscowościach. Podczas rozmowy przy stoliku ruchy ust są dopasowane do wyświetlanego tekstu. Gra nie zawiera dubbingu. Postacie zwalniają przed zatrzymaniem, obracają się i stawiają kroki zależnie od przebytej drogi. Tekstury twarzy, drzew, nieba i materiałów są osadzone w pliku gry. Powstały na potrzeby gry z użyciem generatora obrazów.

## Zmiany w grze

Źródła są w katalogu `src/`. Do przygotowania nowej wersji potrzebny jest Node.js. W katalogu głównym wykonaj poniższe dwa polecenia.

```sh
node src/build.cjs index.html
node tests/game.cjs
```

Zatwierdź zaktualizowane źródła razem z wygenerowanym `index.html`. GitHub Pages udostępnia właśnie ten plik. Gra działa bez zewnętrznych bibliotek, serwera gry i kont graczy.

## Życie w osadzie

Telefon pod klawiszem **T** lub obok aparatu pokazuje prognozę na 90 minut, potrzeby postaci, ogłoszenia, wiadomości i zawody. W soboty i niedziele od 6 do 18 można zapisać się na Puchar Jeziora. Zgłoś wynik na tym samym jeziorze przed północą. Trzy najlepsze ryby punktują w stosunku do maksymalnej masy gatunku.

Mapa prowadzi na plac oraz bezpośrednio pod drzwi sklepów i domku. Przy drzwiach użyj **E** lub dotknij nazwy miejsca. Użyj **E** lub dotknij przycisku placu, żeby kupić prowiant, sprzęt, kombi lub wynająć domek. Auto obsłużysz klawiszem **C** lub przez telefon. Bagażnik znajdziesz w plecaku w zakładce z wyposażeniem. Dostęp do łóżka i schowka w domku jest w menu placu. Praca u rybaka zajmuje godzinę. Od drugiego dnia w grze obowiązują kontrole wirtualnej karty wędkarskiej.

Wybierz nazwę przynęty przy suwaku, żeby zmienić metodę łowienia i ustawić zanętę. Do spinningu potrzebujesz błystki. Przytrzymaj zwijanie, puść podczas brania i ponownie naciśnij, by zaciąć. **X** kończy oczekiwanie. Nawiasy **[** i **]** lub suwak zmieniają hamulec. Kupiony podbierak działa od 82% holu pod klawiszem **N** lub przyciskiem. Po złowieniu wybierz **Pokaż okaz**, a następnie **P** lub aparat.

W czasie burzy pojawiają się krótkie rozbłyski. Gra korzysta z lokalnych efektów dźwiękowych i działa bez serwera po otwarciu pliku HTML na komputerze.
