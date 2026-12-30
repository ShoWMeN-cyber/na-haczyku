# Na haczyku 3.0 — Tajemnice Głębin

Polska gra wędkarska 3D na telefon i komputer. Wymaga włączonego WebGL. Wszystkie tekstury, style i skrypty są w `index.html`. Możesz uruchomić ten plik lokalnie na komputerze.

[Zagraj na telefonie lub komputerze](https://na-haczyku-2.badland-0522.chatgpt.site/)

![Przykładowy render podwodnej sceny z gry bez interfejsu](Pod_woda.png)

## Pierwszy rzut w wersji 3.0

1. W menu wybierz **Tryb swobodny**. Masz od razu podbierak i dostęp do wszystkich łowisk. Na telefonie obróć ekran poziomo.
2. Otwórz **3.0 → Tajemnice Głębin**. Zostań przy stylu klasycznym. Włącz **Kamera podwodna**, **Siła rzutu** i **Ręczne podbieranie**. W standardowym ustawieniu te trzy opcje są wyłączone. Wibracje wymagają obsługi przez przeglądarkę.
3. Ustaw kierunek, odległość i głębokość. Przytrzymaj rzut, puść w złotym polu i uwzględnij wiatr. Do połowu drapieżników możesz założyć żywą przynętę przy metodzie spławikowej lub gruntowej.
4. Po opadnięciu zestawu przełącz widok przyciskiem **Pod wodą** lub **Na brzeg**. Skrót **I** działa podczas połowu, a poza nim otwiera plecak. Poczekaj na właściwe branie. Ryba może tylko skubnąć, po czym odpłynąć.
5. Hamulcem kontroluj napięcie. Przy 82% holu włącz podbierak. Ustaw obręcz drążkiem lub klawiszami **A** i **D**, a następnie wybierz **Podnieś**. Jeśli ryba wyminie obręcz, podciągnij ją ponownie. W **Warsztacie** sprawdzisz kondycję wędki, kołowrotka, żyłki i haczyka.

## Wyprawy

* **Ekspert** wyłącza podwodny podgląd i mierniki holu. Obserwuj wędzisko. Jeśli masz podbierak, obsłuż go ręcznie.
* **Relaks** wydłuża czas na zacięcie i ułatwia hol. W trakcie gry wybierz **Ukryj interfejs**. Dotknij kółka w rogu, żeby go przywrócić. W tym trybie działa też **H**.
* **Zawodowiec** otwiera ligę z kontraktami sponsorów. W panelu ligi odbieraj nagrody za kolejne etapy aż do mistrzostw Polski.
* **Wyprawa survivalowa** korzysta z osobnego zapisu. W ciągu 72 godzin gry złów sześć ryb i upiecz trzy posiłki. Rozstaw namiot na równym, suchym gruncie. W panelu **Biwak** rozpalisz ognisko i zaparzysz kawę.
* **Wielka piątka** podpowiada, gdzie i kiedy szukać wyjątkowych okazów. Warunki zwiększają szanse na spotkanie. Wybierz porę roku na brzegu po zwinięciu zestawu. Zimą łów w przeręblu.
* **Domek i garaż** pozwala zmienić wystrój, ulepszyć silnik, wydać polecenia psu i obejrzeć cztery ostatnie zdjęcia. Model zwierząt i animacje są uproszczone. Światło, wilgoć i ruch ryb gra oblicza podczas rozgrywki.

## Wspólne łowienie

Wybierzcie to samo jezioro. Wejdź w **Tajemnice Głębin → Wspólne łowienie → Utwórz pokój**. Przekaż dziewięcioznakowy kod drugiej osobie. Po wpisaniu kodu i wybraniu **Dołącz** zamknijcie panel i rozpocznijcie grę. Wynik zespołu to łączna masa ryb. Każdy zachowuje własny zapis, pogodę, czas i niezależne brania. Serwer okresowo przesyła położenie postaci w grze, jej ustawienie, stan wędki, godzinę i wynik. Pokój wygasa po 30 minutach bezczynności. Użyj **Rozłącz**, żeby zwolnić miejsce. Wyjście gospodarza zamyka pokój.

Na publicznej stronie i na domenie `showmen-cyber.github.io` pokoje korzystają z opublikowanego serwera gry. Sam GitHub Pages udostępnia pliki statyczne. Przy własnym hostingu obsłuż `/api/pair` przez `multiplayer/worker.mjs`, podłącz bazę D1 jako `DB`, uruchom migrację z `multiplayer/drizzle/` i podaj katalog strony jako `ASSETS`. W przypadku zmiany domeny sprawdź adres w `src/pair.js` i dozwolone pochodzenie w kodzie serwera. Gra solo działa także bez połączenia po otwarciu pliku lokalnie.

## Techniki łowienia i dźwięk

* Dotknij przynęty przy suwaku, żeby wybrać głębokość. Zestaw gruntowy leży przy dnie. Rzucaj w pobliże widocznych ławic.
* Przy spławiku lub gruncie wybierz raz **Podciągnij** albo naciśnij **U**, zanim ryba zacznie skubać. Ruch w czasie skubania może ją spłoszyć. Kiedy pojawi się pasek brania, zatnij w złotym polu. Podczas holu utrzymuj napięcie w zielonym zakresie i obserwuj, ile siły zostało rybie.
* W **Dzienniku** znajdziesz gatunek dnia, przynętę, pory żerowania i rekordy. Za pierwszą rybę wskazanego gatunku na danym jeziorze otrzymasz 8 XP każdego dnia gry. Wypuszczone okazy też się liczą. Rejestr rekordów gatunków działa od wersji 2.1.
* W **Dźwięku** ustawisz osobno otoczenie, sprzęt wędkarski, odgłosy osady i sygnalizatory. Po pierwszym dotknięciu ekranu gra uruchamia dźwięk. Tło łączy wygenerowane odgłosy jeziora, nocy i deszczu z efektami syntezowanymi podczas gry.
* Ptaki wodne nurkują dziobem i zostawiają ślad na wodzie. Czapla reaguje na podejście. Lisy i sarny poruszają się po łukach przy lesie.

## Aktualizacja istniejącej strony

1. Rozpakuj ZIP. Otwórz [repozytorium na-haczyku](https://github.com/ShoWMeN-cyber/na-haczyku).
2. Wybierz **Add file → Upload files**. Przeciągnij zawartość rozpakowanego folderu. Plik `index.html` ma leżeć w katalogu głównym obok `README.md`, `src/`, `tests/` i `multiplayer/`.
3. Zatwierdź przez **Commit changes** na gałęzi używanej przez GitHub Pages. Zachowaj obecną konfigurację strony.
4. Po zakończeniu wdrożenia otwórz [grę](https://showmen-cyber.github.io/na-haczyku/) i sprawdź oznaczenie **3.0** w menu. Jeśli widzisz starszą wersję, odśwież stronę bez usuwania danych witryny.

## Szybki start w wersji 3.0

**Tryb swobodny** uruchomisz w głównym menu. Masz od początku wszystkie trzy jeziora, sprzęt, motorówkę, rower, oba samochody i trzy domki. Głód, pragnienie i zmęczenie są wyłączone. Wybierz przycisk **3.0** lub naciśnij **J**, żeby ustawić pogodę i porę dnia, wyciszyć sygnalizator albo rozłożyć fotel. Wybór godziny wymaga zwinięcia zestawów. Powrót do kariery jest w menu głównym.

| Funkcja | Obsługa |
| --- | --- |
| Fotel | **F** lub **3.0 → Usiądź**. Rozglądaj się i łów na siedząco. Wstań przed marszem, jazdą lub wejściem na łódź. |
| Dwa zestawy | Zarzuć spławik lub grunt, a po opadnięciu zestawu naciśnij **Q** albo **+ Druga wędka**. Drugi zestaw używa tej samej przynęty i metody. Spinning wymaga ciągłego prowadzenia jednej wędki. |
| Branie | Dwa sygnały oznaczają pierwszą wędkę, trzy drugą. **Q** przełącza zestawy lub zacina branie na odłożonym. Holuj jedną rybę naraz. Na drugiej wędce branie trwa do 12 sekund. Przycisk **×** zwija zestaw na podpórce. |
| Hol | Steruj w kierunku strzałki za pomocą **A / D**, strzałek albo poziomego ruchu drążka. Pracuj kołowrotkiem, pilnuj napięcia i reguluj hamulec. |
| Wypuszczanie | Po udanym holu wybierz **Wypuść do jeziora**. Ryba znika z siatki. Za każde trzy wypuszczenia zyskujesz punkt reputacji. |
| Echosonda | Podczas pływania zobaczysz pod łodzią profil dna i echa z promienia 8 m. Jaśniejsze ślady oznaczają bliższe ryby. Mapa **M** pozwala przełączać izobaty. |
| Własny domek | Kup domek na placu za 650 zł dla danego jeziora. Wybierz **Mapa → Mój domek → Domek** lub **Pomost**. W środku naciśnij **E**, aby skorzystać ze schowka lub łóżka. Wynajem daje dostęp do schowka i odpoczynku. |
| Terenówka | W karierze kosztuje 3200 zł na placu. Na lądzie wsiądź przez **C** lub telefon. **G** lub przycisk 4H / 4L przełącza szybki bieg i reduktor do stromych podjazdów. Zmień pojazd w telefonie. |

Każdy z dwóch wymiarów jezior zwiększono o 35%. Zachowano dotychczasowe kładki, wyspy i zaporę. Wypatruj ławic w płytkiej wodzie, kaczek z młodymi, łabędzi, lisów i saren. W pogodne wieczory pojawiają się świetliki, a po deszczu przy niskim słońcu można zobaczyć tęczę.

## Obraz i materiały

Skóra dłoni, palce i rękawy mają własne współrzędne tekstur. Podczas zwijania żyłki i wypuszczania ryby pory skóry, fałdy przy stawach i splot materiału podążają za ruchem. Przy wypuszczaniu ryby postać pochyla się nad wodą. Do zdjęć okazów najlepiej ustaw telefon poziomo.

Nowy zestaw `src/materialsHD.jpg` zawiera skórę, wewnętrzną stronę dłoni, tkaninę, drewno, korę, szczotkowany metal, sierść, pióra i łuski. Gra łączy go z dotychczasowymi materiałami bez dodatkowego pobierania. Przy sterowaniu dotykowym używa mniejszej tekstury zbiorczej. Drobne przedmioty korzystają też z cieniowania proceduralnego.

## Zapisy

Kariera i tryb swobodny mają osobne zapisy automatyczne oraz po trzy ręczne. Po ponownym otwarciu strony menu pokazuje karierę. Aby kontynuować swobodną rozgrywkę, wybierz **Tryb swobodny**. Postęp jest lokalny dla danego urządzenia, przeglądarki i adresu strony.

Pierwsze wczytanie starszego zapisu przenosi gracza i łódź do głównej przystani tego samego jeziora. Kończy bieżący rzut i resetuje położenie pojazdu. Pieniądze, sprzęt, domki, złowione ryby i osiągnięcia zostają zachowane.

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

Źródła są w katalogu `src/`. Do przygotowania nowej wersji potrzebny jest Node.js. Do uruchomienia wszystkich testów użyj Node.js 24. W katalogu głównym wykonaj poniższe polecenia.

```sh
node src/build.cjs index.html
node tests/game.cjs
node tests/expedition.cjs
node tests/angling.cjs
node tests/deep.cjs
node tests/pair.mjs
```

Zatwierdź zaktualizowane źródła razem z wygenerowanym `index.html`. GitHub Pages udostępnia właśnie ten plik. Gra solo nie wymaga konta ani serwera gry.

## Życie w osadzie

Telefon pod klawiszem **T** lub obok aparatu pokazuje prognozę na 90 minut, potrzeby postaci, ogłoszenia, wiadomości i zawody. W soboty i niedziele od 6 do 18 można zapisać się na Puchar Jeziora. Zgłoś wynik na tym samym jeziorze przed północą. Trzy najlepsze ryby punktują w stosunku do maksymalnej masy gatunku.

Mapa prowadzi na plac oraz bezpośrednio pod drzwi sklepów i domku. Przy drzwiach użyj **E** lub dotknij nazwy miejsca. Użyj **E** lub dotknij przycisku placu, żeby kupić prowiant, sprzęt, kombi lub wynająć domek. Auto obsłużysz klawiszem **C** lub przez telefon. Bagażnik znajdziesz w plecaku w zakładce z wyposażeniem. Dostęp do łóżka i schowka w domku jest w menu placu. Praca u rybaka zajmuje godzinę. Od drugiego dnia w grze obowiązują kontrole wirtualnej karty wędkarskiej.

Wybierz nazwę przynęty przy suwaku, żeby zmienić metodę łowienia i ustawić zanętę. Do spinningu potrzebujesz błystki. Przytrzymaj zwijanie, puść podczas brania i ponownie naciśnij, by zaciąć. **X** kończy oczekiwanie. Nawiasy **[** i **]** lub suwak zmieniają hamulec. Podbierak działa od 82% holu pod klawiszem **N** lub przyciskiem. Po złowieniu wybierz **Pokaż okaz**, a następnie **P** lub aparat.

W czasie burzy pojawiają się krótkie rozbłyski. Gra korzysta z lokalnych efektów dźwiękowych i działa bez serwera po otwarciu pliku HTML na komputerze.
