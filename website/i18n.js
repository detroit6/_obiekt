/* Language: English or Polish. The page is written in English. In Polish mode every text the page shows is looked up here, by its exact English
   words, and swapped in place; text with no entry is left as it is. It watches the page, so words that code adds later, the builder and the
   order guide included, are translated too. The choice is kept in localStorage ('groma-lang'). To add a word, add a line to PL (or a pattern to RULES). */
(() => {
  const PL = {
    /* page */
    'Open-source modular shelving system.': 'Otwarty, modułowy system regałów.',
    'Preview': 'Podgląd', 'Parts': 'Części', 'Gallery': 'Galeria',
    'Download the files, change them, have them made on demand.': 'Pobierz pliki, zmień je, zamów wykonanie na żądanie.',
    'Click one to see it closer.': 'Kliknij, żeby obejrzeć z bliska.',
    'Renders, not photographs. Click one to see it closer.': 'To rendery, nie zdjęcia. Kliknij, żeby obejrzeć z bliska.',
    'View all parts': 'Wszystkie części', 'Install guide': 'Instrukcja montażu', 'Design your own': 'Zaprojektuj własny',
    'Questions or problems': 'Pytania lub problemy', 'Sizes may change.': 'Wymiary mogą się zmienić.', 'Clock: ': 'Zegar: ',
    'Close': 'Zamknij', 'Sign up': 'Zapisz się', 'Email': 'E-mail', 'Stay up to date': 'Bądź na bieżąco', 'Enter your email': 'Wpisz adres e-mail',
    'Draft site. Your email was not saved.': 'Strona robocza. Twój e-mail nie został zapisany.', 'Saving': 'Zapisuję',
    "Thanks. You're on the list.": 'Dziękujemy. Jesteś na liście.', 'Check email': 'Sprawdź adres e-mail', 'Not saved, try again': 'Nie zapisano, spróbuj ponownie',
    '_obiekt, back to the top': '_obiekt, na górę strony', '_obiekt on GitHub': '_obiekt na GitHubie',
    'A drawing of a long wall of steel shelves with books, drawers, a desk and a record player. Below it, every part on its own.': 'Rysunek długiej ściany stalowych półek z książkami, szufladami, biurkiem i gramofonem. Pod spodem każda część osobno.',
    'The wall, live': 'Ściana na żywo', 'Kind of part': 'Rodzaj części', 'Bay width': 'Szerokość pola', 'Also needed': 'Potrzebne dodatkowo',
    'Switch between day and night': 'Przełącz dzień i noc', 'Day or night': 'Dzień lub noc', 'Time of day': 'Pora dnia',
    'Wood and paint': 'Drewno i kolor', 'Find a color or RAL number': 'Szukaj koloru lub numeru RAL', 'Find a color': 'Szukaj koloru', 'Choose a part': 'Wybierz część',
    'Sizes and materials': 'Wymiary i materiały', 'Back to the top': 'Na górę strony', 'Language': 'Język',
    'Sizes': 'Wymiary', 'Materials': 'Materiały', 'Shelves': 'Półki', 'Uprights': 'Słupki', 'Finish': 'Wykończenie', 'Wood shelf': 'Półka drewniana', 'Screws': 'Śruby',
    'Shelf widths': 'Szerokości półek', 'Shelf depth': 'Głębokość półki', 'Upright width': 'Szerokość słupka', 'Shelves move every': 'Półki przesuwa się co',
    '0.48 cm steel': 'stal 0,48 cm', '0.64 and 0.48 cm steel': 'stal 0,64 i 0,48 cm', 'Blasted zinc': 'Piaskowana, cynkowana', 'Dark ash': 'Ciemny jesion', 'Torx T20': 'Torx T20',
    'Getting it made': 'Jak to wykonać', 'Open source': 'Otwarte źródła',
    'Version 1.5': 'Wersja 1.5', '. Sizes may change.': '. Wymiary mogą się zmienić.', 'Questions': 'Pytania',
    'None of this has been fabricated yet, so this guide hasn\'t been tried on a real wall.': 'Nic z tego nie zostało jeszcze wyprodukowane, więc ta instrukcja nie była sprawdzona na prawdziwej ścianie.',
    'Ask a question or report a problem': 'Zadaj pytanie lub zgłoś problem', 'Before you start': 'Zanim zaczniesz',
    'Install guide, page': 'Instrukcja montażu, strona',
    /* kinds, views, looks */
    'All': 'Wszystko', 'Cabinets': 'Szafki', 'Desk and screens': 'Biurko i ekrany', 'Hooks': 'Haki', 'Lights': 'Światła', 'Rails': 'Szyny',
    'By type': 'Wg rodzaju', 'By name': 'Wg nazwy', 'By size': 'Wg rozmiaru',
    'Day and night': 'Dzień i noc', 'Blue at night, in color by day.': 'Niebieski w nocy, kolorowy w dzień.',
    'X-ray': 'Rentgen', 'See through, back edges too.': 'Przezroczysty, z tylnymi krawędziami.', 'Blue night': 'Niebieska noc', 'Line by day, blue by night.': 'Kreska w dzień, niebieski w nocy.',
    'Blue': 'Niebieski', 'Blue.': 'Niebieski.', 'blue palette': 'niebieska paleta', 'day and night': 'dzień i noc', 'Ink black, deep blue, slate, denim and eggshell.': 'Atramentowa czerń, głęboki granat, łupek, dżins i skorupka jajka.',
    'Color 1': 'Kolor 1', 'Color 2': 'Kolor 2', 'Color 1.': 'Kolor 1.', 'Color 2.': 'Kolor 2.', 'color 1': 'kolor 1', 'color 2': 'kolor 2',
    'Charcoal blue, verdigris, sun yellow, sand and peach.': 'Grafitowy błękit, patyna, słoneczny żółty, piasek i brzoskwinia.', 'Earth tones: browns, sages and olive.': 'Ziemiste tony: brązy, szałwie i oliwka.', 'blue lines': 'niebieskie linie',
    'Black ash': 'Czarny jesion', 'Brown ash': 'Brązowy jesion', 'Straight grain. For wood shelves, desks and cabinets.': 'Proste słoje. Do półek drewnianych, biurek i szafek.',
    'Smoked. For wood shelves, desks and cabinets.': 'Wędzony. Do półek drewnianych, biurek i szafek.', 'No color by that name here.': 'Nie ma tu takiego koloru.',
    'Tiger rug': 'Skóra tygrysa', 'After old Tibetan tiger rugs.': 'Na wzór dawnych tybetańskich dywanów tygrysich.', 'Cup of pencils': 'Kubek z ołówkami',
    'Back to the wall': 'Wróć do ściany', 'All pictures': 'Wszystkie obrazy', 'All parts': 'Wszystkie części',
    'Download STEP': 'Pobierz STEP', 'Download .step': 'Pobierz .step', 'Download .stl': 'Pobierz .stl', 'Copy prompt': 'Kopiuj prompt', 'Optional. ': 'Opcjonalnie. ', ' Draft.': ' Szkic.', ' This width is a draft.': ' Ta szerokość to szkic.',
    ' Made on demand by OSH Cut, SendCutSend or a similar shop. Not fabricated yet.': ' Wykonywane na żądanie przez OSH Cut, SendCutSend lub podobną firmę. Jeszcze nie wyprodukowane.',
    'Not available here': 'Niedostępne tutaj', 'Saved': 'Zapisano', 'Not saved': 'Nie zapisano', 'Download failed': 'Pobieranie nie powiodło się', 'Copy failed': 'Kopiowanie nie powiodło się', 'Copied': 'Skopiowano',
    'The parts are drawn to be made on demand: send a STEP file to': 'Części są rysowane tak, by wykonać je na żądanie: wyślij plik STEP do',
    'or a similar shop, which will cut and bend a single piece. Order one and check it before the rest.': 'lub podobnej firmy, która potnie i zegnie pojedynczy element. Zamów jedną sztukę i sprawdź ją, zanim zamówisz resztę.',
    'The files are free to use, change and sell under': 'Pliki można swobodnie używać, zmieniać i sprzedawać na licencji',
    ', which asks that changed designs stay open too. Made one better, or found a mistake? Send it back': ', która wymaga, żeby zmienione projekty też pozostały otwarte. Ulepszyłeś coś albo znalazłeś błąd? Odeślij to',
    'on GitHub': 'na GitHubie',
    'The uprights are screwed together through M4 x 0.7 threads. If the steel shop didn’t cut them, you need a': 'Słupki skręca się przez gwinty M4 x 0,7. Jeśli firma tnąca stal ich nie wykonała, potrzebujesz',
    'tap that fits a cordless drill': 'gwintownika do wiertarki akumulatorowej', 'and': 'i', 'cutting fluid': 'płynu do gwintowania',
    '. Use drill mode, not impact. Go slowly, keep it straight and reverse it out. Run the tap through again after plating.': '. Używaj trybu wiercenia, nie udaru. Idź powoli, prowadź prosto i wykręcaj. Po cynkowaniu przejedź gwintownikiem jeszcze raz.',
    'If the shop didn’t cut the countersinks, you need two bits:': 'Jeśli firma nie wykonała pogłębień, potrzebujesz dwóch wierteł:',
    '90 degrees': '90 stopni', 'for the M4 screws and': 'do śrub M4 i', '82 degrees': '82 stopnie', 'for the wall screws.': 'do wkrętów do ściany.',
    'Take off sharp edges with a': 'Ostre krawędzie zdejmij', 'deburring tool': 'narzędziem do gratowania',
    'The wood isn’t something to order online yet. For ash shelves, desks and cabinets, find the ash and cut it, or ask a woodworker to make it.': 'Drewna nie da się jeszcze zamówić online. Do półek, biurek i szafek z jesionu znajdź jesion i przytnij go albo poproś stolarza.',
    'All of it': 'Wszystko', 'Open the icon editor on the screen over the desk': 'Otwórz edytor ikon na ekranie nad biurkiem',
    'Library. Two-way shelves, floor to ceiling.': 'Biblioteka. Półki dwustronne od podłogi do sufitu.',
    'Kitchen. Wine, glass and pot shelves. Glass shelf is a draft.': 'Kuchnia. Półki na wino, szklanki i doniczki. Półka na szklanki to szkic.',
    'Dark wall. Two-way and display shelves.': 'Ciemna ściana. Półki dwustronne i ekspozycyjne.', 'Crate arms. A crate on slides.': 'Ramiona skrzynki. Skrzynka na prowadnicach.',
    'Workshop. Shelves and a level rail with hooks.': 'Warsztat. Półki i szyna pozioma z hakami.', 'Ball bearing and shoulder screw. Draft.': 'Łożysko kulkowe i śruba z kołnierzem. Szkic.',
    /* parts */
    'Two-way shelf': 'Półka dwustronna', '0.48 cm steel. Hangs either way up.': 'Stal 0,48 cm. Wisi dowolną stroną do góry.',
    'Slim shelf': 'Półka wąska', '10.2 cm deep. For jars and paperbacks.': '10,2 cm głębokości. Na słoiki i książki w miękkiej oprawie.',
    'Record shelf': 'Półka na płyty', '30 cm deep.': '30 cm głębokości.',
    'Turntable shelf': 'Półka na gramofon', '38 cm deep. For a 60 cm bay.': '38 cm głębokości. Do pola 60 cm.',
    'Shelf with a rail': 'Półka z szyną', 'Hooks fit along its back edge.': 'Haki zawiesza się wzdłuż jej tylnej krawędzi.',
    'Lit shelf': 'Półka z oświetleniem', 'The front edge hides an LED strip.': 'Przednia krawędź kryje taśmę LED.',
    'Tilted shelf': 'Półka pochyła', 'For shoes and magazines.': 'Na buty i czasopisma.',
    'Display shelf': 'Półka ekspozycyjna', '15 degree lean.': 'Pochylenie 15 stopni.',
    'Wine shelf': 'Półka na wino', 'Seven bottles.': 'Siedem butelek.', 'Glass shelf': 'Półka na szklanki', 'Fourteen glasses.': 'Czternaście szklanek.',
    'Step shelf': 'Półka schodkowa', 'Two levels.': 'Dwa poziomy.', 'Pot shelf': 'Półka na doniczki', 'Holes for pots.': 'Otwory na doniczki.',
    'Valley shelf': 'Półka „dolina”', 'For books.': 'Na książki.', 'Ridge shelf': 'Półka „grzbiet”', 'For magazines and open books.': 'Na czasopisma i otwarte książki.',
    'Bookend shelf': 'Półka z podpórkami', 'Bookends folded up from the shelf.': 'Podpórki do książek odgięte z półki.', 'Ash shelf': 'Półka z jesionu', 'Dark ash on steel ends.': 'Ciemny jesion na stalowych bokach.',
    'Corner shelf, L': 'Półka narożna, L', 'For an inside corner, 60 cm each way. Hooks on one wall and rests on an arm on the other.': 'Do narożnika wewnętrznego, 60 cm w każdą stronę. Zawieszona na jednej ścianie, na drugiej opiera się na ramieniu.',
    'Corner shelf, deep': 'Półka narożna, głęboka', 'For an inside corner, 60 cm each way. Straight across the front.': 'Do narożnika wewnętrznego, 60 cm w każdą stronę. Prosty front.',
    'Corner shelf, outside': 'Półka narożna, zewnętrzna', 'Goes round an outside corner, 60 cm each way, on four arms. Make two of each arm file.': 'Okrąża narożnik zewnętrzny, 60 cm w każdą stronę, na czterech ramionach. Z każdego pliku ramienia zrób dwie sztuki.',
    'Slide-on bookend': 'Podpórka nasuwana', 'Grips any plain shelf.': 'Zaciska się na każdej zwykłej półce.',
    'Cabinet, two doors': 'Szafka, dwoje drzwi', 'Cabinet, sliding': 'Szafka, przesuwna', 'Cabinet, drop front': 'Szafka, opadający front', 'Cabinet, tip-out bins': 'Szafka, uchylne pojemniki',
    'Cabinet, lift-up': 'Szafka, otwierana w górę', 'Cabinet, lift-up flap': 'Szafka, klapa w górę', 'Cabinet, reeded glass': 'Szafka, szkło ryflowane', 'Open cabinet': 'Szafka otwarta', '60 cm bay.': 'Pole 60 cm.',
    'Drawer unit': 'Zestaw szuflad', 'One, two or three drawers. In an 80 cm bay, one.': 'Jedna, dwie lub trzy szuflady. W polu 80 cm jedna.',
    'Drawer': 'Szuflada', 'Folded steel.': 'Gięta stal.', 'Crate arms': 'Ramiona skrzynki', 'Hold a crate on slides.': 'Trzymają skrzynkę na prowadnicach.',
    'Desk': 'Biurko', 'Ash top on two steel ends.': 'Blat z jesionu na dwóch stalowych bokach.',
    'Screen bar': 'Belka na ekran', 'Across an 80 cm bay. Takes a screen or an arm.': 'Przez pole 80 cm. Mieści ekran lub ramię.',
    'Thin screen bar': 'Cienka belka na ekran', 'Across an 80 cm bay. Takes a screen, not an arm.': 'Przez pole 80 cm. Mieści ekran, bez ramienia.',
    'Screen bar for a cable cover': 'Belka na ekran z osłoną kabli', 'The screen bar with a split foot, so a cable cover fits under it.': 'Belka na ekran z rozdwojoną stopą, żeby pod nią zmieściła się osłona kabli.',
    'Thin screen bar for a cable cover': 'Cienka belka na ekran z osłoną kabli', 'The thin screen bar with a split foot.': 'Cienka belka na ekran z rozdwojoną stopą.',
    'Cable cover': 'Osłona kabli', 'Hides the cords from the screen down to the desk. For the two bars with a split foot.': 'Ukrywa kable od ekranu do biurka. Do dwóch belek z rozdwojoną stopą.',
    'Wire clip': 'Klips na kabel', 'Hooks on the rail and holds a cord. Right and left.': 'Zawiesza się na szynie i trzyma kabel. Prawy i lewy.',
    'TV mount': 'Uchwyt na telewizor', 'Across an 80 cm bay.': 'Przez pole 80 cm.', 'Lamp arm': 'Ramię lampy', 'Holds a pendant by its cord.': 'Trzyma lampę wiszącą za przewód.',
    'Long arm': 'Długie ramię', 'Long arms': 'Długie ramiona', 'For timber. Used in pairs.': 'Do drewna. Używane parami.',
    'Coat hook': 'Wieszak na ubrania', 'One flat piece of 0.64 cm steel. Hooks over the level rail anywhere.': 'Jeden płaski element ze stali 0,64 cm. Zawiesza się na szynie poziomej w dowolnym miejscu.',
    'Small hook': 'Mały hak', 'For keys. 3.2 cm deep.': 'Na klucze. 3,2 cm głębokości.', 'Long hook': 'Długi hak', 'For a few bags. 8.9 cm deep.': 'Na kilka toreb. 8,9 cm głębokości.',
    'Picture hook': 'Hak na obraz', 'For framed pictures.': 'Na obrazy w ramach.', 'Key shelf': 'Półka na klucze', 'For the level rail.': 'Na szynę poziomą.',
    'Big hook': 'Duży hak', 'A 7.6 cm half circle, for a coil of cord or a big bag.': 'Półkole 7,6 cm, na zwój przewodu lub dużą torbę.',
    'Ledge': 'Listwa', 'Used in pairs. Holds a frame, a record or a book standing up.': 'Używana parami. Trzyma ramę, płytę lub książkę ustawioną pionowo.',
    'Cord cleat': 'Zaczep na przewód', 'Winds up a cord.': 'Do nawijania przewodu.', 'Cup ring': 'Obręcz na kubek', 'Holds a tumbler or a cup of pencils.': 'Trzyma szklankę lub kubek z ołówkami.',
    'Bin strip': 'Listwa na pojemniki', 'Holds four plastic bins, 10.2 cm wide. For the level rail.': 'Trzyma cztery plastikowe pojemniki szerokości 10,2 cm. Na szynę poziomą.',
    'Fork': 'Widełki', 'For a guitar or a broom.': 'Na gitarę lub miotłę.', 'Short bar': 'Krótka belka', 'A 1.6 cm bar between two plates.': 'Pręt 1,6 cm między dwiema płytami.',
    'Long bar': 'Długa belka', 'For towels.': 'Na ręczniki.', 'Slot bar': 'Belka z szczelinami', 'Takes hooks. No wall screws.': 'Przyjmuje haki. Bez śrub do ściany.',
    'Cross rail': 'Szyna poprzeczna', 'Hangs between two uprights. Takes everything the level rail takes, with no wall screws.': 'Wisi między dwoma słupkami. Przyjmuje wszystko, co szyna pozioma, bez śrub do ściany.',
    'Magnet board': 'Tablica magnetyczna', 'Slots along the foot.': 'Szczeliny wzdłuż dolnej krawędzi.',
    'Wall washer': 'Oświetlenie ścienne', 'Lights the wall above it.': 'Oświetla ścianę nad sobą.', 'Lamp shelf': 'Półka z lampą', 'A slot at the back for the cord.': 'Szczelina z tyłu na przewód.',
    'Picture light': 'Lampka do obrazu', 'Hangs on the level rail, over a frame.': 'Wisi na szynie poziomej, nad ramą.', 'Globe light': 'Lampa kula', 'Reading light': 'Lampka do czytania', 'Hangs on one upright.': 'Wisi na jednym słupku.',
    'Line light': 'Lampa liniowa', 'Upright, 80 cm long. Two arms hold it.': 'Pionowa, długość 80 cm. Trzymają ją dwa ramiona.',
    'A slot every 2.5 cm. One end shown.': 'Szczelina co 2,5 cm. Pokazany jeden koniec.', 'For low runs. One end shown.': 'Do niskich zestawów. Pokazany jeden koniec.', 'For one shelf. One end shown.': 'Do jednej półki. Pokazany jeden koniec.',
    'Two columns of slots, for where two bays meet. One end shown.': 'Dwie kolumny szczelin, tam gdzie stykają się dwa pola. Pokazany jeden koniec.', 'Two columns of slots. One end shown.': 'Dwie kolumny szczelin. Pokazany jeden koniec.',
    'Back plate': 'Płyta tylna', 'Screws to the wall. One end shown.': 'Przykręcana do ściany. Pokazany jeden koniec.', 'Level rail': 'Szyna pozioma', 'The 120 cm upright on its side. One end shown.': 'Słupek 120 cm położony na boku. Pokazany jeden koniec.',
    'Joining key': 'Klucz łączący', 'Joins two back plates end to end.': 'Łączy dwie płyty tylne końcami.', 'Aligner': 'Przymiar montażowy', 'For installing. Sets spacing and level.': 'Do montażu. Ustawia rozstaw i poziom.',
    /* builder */
    'Your wall. Left and right arrows choose a part, up and down move it, Enter opens it or turns it over, Delete takes it off.': 'Twoja ściana. Strzałki w lewo i w prawo wybierają część, w górę i w dół przesuwają ją, Enter otwiera ją lub obraca, Delete zdejmuje.',
    'Line this up with your floor': 'Ułóż to równo z podłogą', 'Drag a part onto the wall, or start here.': 'Przeciągnij część na ścianę albo zacznij tutaj.',
    'Carry on with yours': 'Kontynuuj swój projekt', 'Start from a layout': 'Zacznij od gotowego układu', 'Photo of your wall': 'Zdjęcie Twojej ściany', 'Your photo stays on this device.': 'Twoje zdjęcie zostaje na tym urządzeniu.',
    'None of the parts have been fabricated yet. They are drawn to be made on demand by OSH Cut, SendCutSend or a similar shop.': 'Żadna z części nie została jeszcze wyprodukowana. Są narysowane tak, by wykonała je na żądanie firma taka jak OSH Cut czy SendCutSend.',
    'Scan to open this on your phone, and take the photo there.': 'Zeskanuj, żeby otworzyć na telefonie i zrobić zdjęcie tam.', 'Code that opens this page on a phone': 'Kod otwierający tę stronę na telefonie',
    'Start again': 'Zacznij od nowa', 'Undo': 'Cofnij', 'Order guide': 'Przewodnik zamawiania', 'Shopping list': 'Lista zakupów', 'Item no.': 'Lp.', 'Item': 'Pozycja', 'Dimension, cm': 'Wymiar, cm', 'Pieces': 'Sztuk', 'Download .csv': 'Pobierz .csv', 'Made in _obiekt, an open modular shelving system.': 'Wygenerowano w _obiekt, otwartym modułowym systemie regałów.', 'Copy list': 'Kopiuj listę', 'Copied': 'Skopiowano', 'Print': 'Drukuj', 'Total': 'Razem', 'Nothing chosen yet.': 'Nic jeszcze nie wybrano.', 'The list could not load': 'Nie udało się wczytać listy', 'Photo shows': 'Zdjęcie pokazuje', 'Kinds of part': 'Rodzaje części',
    'Make it night': 'Włącz noc', 'Make it day': 'Włącz dzień', 'Sound is on': 'Dźwięk włączony', 'Sound is off': 'Dźwięk wyłączony', 'Let go to take it off': 'Puść, żeby zdjąć',
    'Back': 'Wstecz', 'Escape': 'Escape', 'Your wall': 'Twoja ściana', 'Drag the wall to move the shelves. Your photo stays on this device.': 'Przeciągnij ścianę, żeby przesunąć półki. Twoje zdjęcie zostaje na tym urządzeniu.',
    'That photo could not be opened': 'Nie udało się otworzyć tego zdjęcia', 'Try a JPEG or PNG.': 'Spróbuj JPEG lub PNG.', 'The guide could not load': 'Nie udało się wczytać przewodnika', 'Try again in a moment.': 'Spróbuj ponownie za chwilę.',
    'The builder could not start in this browser.': 'Konstruktor nie uruchomił się w tej przeglądarce.',
    'Storage': 'Przechowywanie', 'Things': 'Przedmioty', 'Books': 'Książki', 'Records': 'Płyty', 'Kitchen': 'Kuchnia', 'Wine and glasses': 'Wino i szklanki', 'Drawers': 'Szuflady', 'Listening': 'Słuchanie',
    'Display and ridge': 'Ekspozycja i grzbiety', 'Entry': 'Przedpokój', 'Step and pots': 'Schodki i doniczki', 'Bookends': 'Podpórki do książek', 'Workshop': 'Warsztat', 'Bedside': 'Przy łóżku',
    'One drawer': 'Jedna szuflada', 'Two drawers': 'Dwie szuflady', 'Three drawers': 'Trzy szuflady', 'Crate on slides': 'Skrzynka na prowadnicach',
    'Tap to turn it over.': 'Dotknij, żeby obrócić.', 'Tap to switch it on or off.': 'Dotknij, żeby włączyć lub wyłączyć.', 'Tap to slide it.': 'Dotknij, żeby wysunąć.', 'Tap one to slide it.': 'Dotknij jednej, żeby wysunąć.',
    'Tap a door.': 'Dotknij drzwi.', 'Tap the front.': 'Dotknij frontu.', 'Tap a bin.': 'Dotknij pojemnika.', 'Tap the flap.': 'Dotknij klapy.', 'Tap a pane.': 'Dotknij szyby.',
    'Picture light': 'Lampka do obrazu', 'Globe': 'Kula', 'Key shelf with a light': 'Półka na klucze z lampką', 'Key shelf with a dish': 'Półka na klucze z miseczką',
    'Tape dispenser': 'Dyspenser taśmy', 'Glass tube': 'Szklana rurka', 'Bin': 'Pojemnik', 'Little car': 'Samochodzik', 'Kettle': 'Czajnik', 'Bowls': 'Miski', 'Bowl': 'Miska', 'Cat lamp': 'Lampa kot',
    'Tape recorder': 'Magnetofon', 'Bottle': 'Butelka', 'Tray': 'Taca', 'Bell': 'Dzwonek', 'Plant': 'Roślina', 'Tall plant': 'Wysoka roślina', 'Camera': 'Aparat', 'Folded sculpture': 'Złożona rzeźba',
    'Paper lamp': 'Lampa papierowa', 'Clock': 'Zegar', 'Box': 'Pudełko', 'Small box': 'Małe pudełko', 'Vase': 'Wazon', 'Suitcase': 'Walizka', 'Speaker': 'Głośnik', 'Turntable': 'Gramofon', 'Jug': 'Dzbanek',
    'Jar': 'Słoik', 'Teapot': 'Dzbanek do herbaty', 'Basket': 'Kosz', 'Paint can': 'Puszka farby', 'Receiver': 'Odbiornik', 'Lamp': 'Lampa', 'Dish': 'Miseczka', 'Laptop': 'Laptop', 'Big books': 'Duże książki',
    'Big book': 'Duża książka', 'Radio': 'Radio', 'Object': 'Przedmiot', 'Hook with a tote': 'Hak z torbą', 'Hook with an umbrella': 'Hak z parasolem', 'Hook with a bag': 'Hak z torbą', 'Headphones': 'Słuchawki',
    'Peg': 'Kołek', 'Picture': 'Obraz', 'Hook': 'Hak', 'Ledges, a pair': 'Listwy, para', 'Table lamp': 'Lampa stołowa', 'Lamp arm ': 'Ramię lampy ', 'Plain shelf': 'Zwykła półka',
    'Drawers and crates stay below 120 cm, so you can see in.': 'Szuflady i skrzynki zostają poniżej 120 cm, żeby było widać, co w środku.', 'No room for it here.': 'Nie ma tu dla niej miejsca.',
    'What hangs on it has no room here.': 'To, co na niej wisi, nie mieści się tutaj.', 'Let go to take it off the wall.': 'Puść, żeby zdjąć ze ściany.', 'Everything on it comes along.': 'Wszystko, co na niej, jedzie razem z nią.',
    'Bring it to the wall.': 'Przenieś na ścianę.', 'Let go to drop it.': 'Puść, żeby upuścić.', 'No room for it yet. Drag it onto the open wall.': 'Na razie nie ma miejsca. Przeciągnij na wolną ścianę.',
    'It needs a deeper shelf with room on it.': 'Potrzebuje głębszej półki z wolnym miejscem.', 'It needs a shelf with room on it.': 'Potrzebuje półki z wolnym miejscem.',
    'Drag it to a level rail, or onto the open wall.': 'Przeciągnij na szynę poziomą albo na wolną ścianę.', 'For hooks.': 'Na haki.', 'Off. ': 'Wyłączone. ', 'Tap to switch it.': 'Dotknij, żeby przełączyć.',
    ' Tap again for the next one.': ' Dotknij ponownie, żeby przejść do następnego.', 'Drag it to another shelf.': 'Przeciągnij na inną półkę.', 'Ends up. ': 'Końce do góry. ', 'No room to turn it over here.': 'Nie ma tu miejsca, żeby ją obrócić.',
    'Drag it along the rail.': 'Przeciągnij wzdłuż szyny.', 'Drag to move it.': 'Przeciągnij, żeby przesunąć.', ' from the floor': ' od podłogi', ' draft': ' szkic',
    /* order guide */
    'Not chosen yet': 'Jeszcze nie wybrano', 'Wood studs': 'Drewniane słupki ścienne', 'Hollow wall': 'Ściana pusta (płyta g-k)', 'Concrete or brick': 'Beton lub cegła', 'Two single uprights': 'Dwa pojedyncze słupki', 'One double upright': 'Jeden słupek podwójny',
    'Screen on the bar': 'Ekran na belce', 'TV with M6 holes': 'Telewizor z otworami M6', 'Wall': 'Ściana', 'Joints': 'Połączenia', 'Screen': 'Ekran', 'Preparing': 'Przygotowuję',
    'Have the rest made': 'Zamów wykonanie reszty', 'Find the wood and the rest': 'Znajdź drewno i resztę', 'Find the wood': 'Znajdź drewno',
    'Download the parts above. Their quantities are in the lists below.': 'Pobierz części z góry. Ich ilości są na listach poniżej.', 'The bars are cut from the stock on the list below.': 'Pręty tnie się z materiału z listy poniżej.',
    'Before you order': 'Zanim zamówisz', 'Parts and order': 'Części i zamówienie',
    'Also a drill, a tape measure, a pencil and a wire detector.': 'Dodatkowo wiertarka, miarka, ołówek i wykrywacz przewodów.',
    'Also a drill with a 1.3 cm bit for the toggles, a tape measure, a pencil and a wire detector.': 'Dodatkowo wiertarka z wiertłem 1,3 cm do kołków motylkowych, miarka, ołówek i wykrywacz przewodów.',
    'Also a hammer drill with a 6 mm masonry bit for the plugs, a tape measure, a pencil and a wire detector.': 'Dodatkowo wiertarka udarowa z wiertłem do betonu 6 mm do kołków, miarka, ołówek i wykrywacz przewodów.',
    'Hollow wall fixings are only for bays 60 cm wide or less. The 80 cm bays need studs or a solid wall.': 'Mocowania do ściany pustej są tylko dla pól o szerokości 60 cm lub mniejszej. Pola 80 cm wymagają słupków ściennych lub pełnej ściany.',
    'Comes with sharp edges. Soften them by hand': 'Ma ostre krawędzie. Zeszlifuj je ręcznie', ' Draft parts are left out.': ' Części robocze są pominięte.', ' So are the draft parts.': ' Części robocze też.',
    'Before plating, go over any edge that is still sharp with the deburring tool. Small parts come sharp from the shop.': 'Przed cynkowaniem przejedź narzędziem do gratowania po każdej wciąż ostrej krawędzi. Małe części przychodzą ze sklepu ostre.',
    'The ash pieces aren’t something to order online yet. Buy ash from a lumber yard and cut it, or ask a woodworker or CNC shop to make them. No shop has checked these files.': 'Elementów z jesionu nie da się jeszcze zamówić online. Kup jesion w tartaku i przytnij go albo poproś stolarza lub firmę z CNC. Żadna firma nie sprawdziła tych plików.',
    'Wood studs ': 'Drewniane słupki ścienne ', 'metal piece': 'element metalowy',
  };
  const RULES = [
    [/^(\d+) cm bay$/, 'Pole $1 cm'], [/^(\d+) cm bay, (\d+) cm tall$/, 'Pole $1 cm, wysokość $2 cm'], [/^(\d+) cm uprights\.$/, 'Słupki $1 cm.'],
    [/^(\d+) cm wide$/, 'szerokość $1 cm'], [/^(\d+) cm from the floor(\.?)$/, '$1 cm od podłogi$2'],
    [/^Upright, (\d+) cm$/, 'Słupek, $1 cm'], [/^Double upright, (\d+) cm$/, 'Słupek podwójny, $1 cm'],
    [/^Upright, (\d+) cm, back plate$/, 'Słupek, $1 cm, płyta tylna'], [/^Double upright, (\d+) cm, back plate$/, 'Słupek podwójny, $1 cm, płyta tylna'],
    [/^Painted front\. (.*)\. Screen color is approximate\.$/, 'Front malowany. $1. Kolor na ekranie jest przybliżony.'],
    [/^This one needs a (.*) cm bay\.$/, 'Ta wymaga pola $1 cm.'], [/^It needs a record shelf with (\d+) cm free above it\.$/, 'Potrzebuje półki na płyty z $1 cm wolnego miejsca nad nią.'],
    [/^The (.*) comes off\.$/, 'Zdejmujesz: $1.'], [/^Download (.*)$/, 'Pobierz $1'], [/^Draw it in (.*)$/, (m, a) => 'Rysuj w trybie: ' + tr(a)], [/^Drawing style: (.*)\. Change it$/, (m, a) => 'Styl rysunku: ' + tr(a) + '. Zmień'], [/^Drawn in: (.*)$/, (m, a) => 'Rysunek w trybie: ' + tr(a)],
    [/^(\d+) bays?, (\d+) parts?$/, (m, a, b) => `${a} ${a == 1 ? 'pole' : plural(a, 'pola', 'pól')}, ${b} ${b == 1 ? 'część' : plural(b, 'części', 'części')}`],
    [/^(\d+) (bay|bays)$/, (m, a) => `${a} ${a == 1 ? 'pole' : plural(a, 'pola', 'pól')}`],
    [/^Install guide, page (\d+)$/, 'Instrukcja montażu, strona $1'],
  ];
  const plural = (n, few, many) => { n = +n; const a = n % 10, b = n % 100; return a >= 2 && a <= 4 && !(b >= 12 && b <= 14) ? few : many };
  const REV = Object.fromEntries(Object.entries(PL).map(([k, v]) => [v, k]));
  let lang = 'pl'; try { const q = new URLSearchParams(location.search).get('lang'); if (q == 'pl' || q == 'en') localStorage.setItem('groma-lang', q); lang = localStorage.getItem('groma-lang') || 'pl' } catch { }
  const maps = new WeakMap(), amap = new WeakMap(), ATTR = ['aria-label', 'title', 'placeholder', 'alt'], SKIP = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'NOSCRIPT', 'TEXTAREA'])
  const tr = s => {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2]; if (!core) return s
    let out = PL[s] ?? PL[core]
    if (out == null) for (const [re, to] of RULES) if (re.test(core)) { out = core.replace(re, to); break }
    if (out != null) out = PL[s] != null ? out : m[1] + out + m[3]; else out = s
    return /\b(cm|mm|ml)\b/.test(out) ? out.replace(/(\d)\.(\d)/g, '$1,$2') : out
  }
  const back = s => REV[s.trim()] != null ? s.replace(s.trim(), REV[s.trim()]) : s
  function text(n) {
    const cur = n.nodeValue, rec = maps.get(n), en = rec && cur === rec.pl ? rec.en : lang == 'en' ? cur : back(cur), pl = lang == 'pl' ? tr(en) : en
    maps.set(n, { en, pl }); if (pl !== cur) n.nodeValue = pl
  }
  function attr(el, a) {
    const cur = el.getAttribute(a); if (cur == null) return; let r = amap.get(el); if (!r) amap.set(el, r = {}); const rec = r[a]
    const en = rec && cur === rec.pl ? rec.en : lang == 'en' ? cur : back(cur), pl = lang == 'pl' ? tr(en) : en; r[a] = { en, pl }; if (pl !== cur) el.setAttribute(a, pl)
  }
  function walk(root) {
    if (root.nodeType == 3) { if (!SKIP.has(root.parentNode?.nodeName)) text(root); return }
    if (root.nodeType != 1 || root.nodeName == 'SCRIPT' || root.nodeName == 'STYLE') return
    for (const a of ATTR) if (root.hasAttribute(a)) attr(root, a)
    if (!SKIP.has(root.nodeName)) for (const c of root.childNodes) walk(c)
  }
  let busy = false
  const mo = new MutationObserver(list => {
    if (busy) return; busy = true
    for (const r of list) { if (r.type == 'characterData') walk(r.target); else if (r.type == 'attributes') attr(r.target, r.attributeName); else for (const n of r.addedNodes) walk(n) }
    busy = false
  })
  const start = () => mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR })
  function apply() { busy = true; walk(document.documentElement); document.title = lang == 'pl' ? tr(titleEn) : titleEn; document.documentElement.lang = lang; busy = false; buttons() }
  const titleEn = document.title
  function buttons() { for (const l of ['pl', 'en']) document.getElementById('lang-' + l)?.setAttribute('aria-pressed', lang == l) }
  function set(l) { lang = l; try { localStorage.setItem('groma-lang', l) } catch { } apply(); dispatchEvent(new Event('groma-lang')) }
  window.L10N = { lang: () => lang, set, tr }
  const go = () => { document.getElementById('lang-pl')?.addEventListener('click', () => set('pl')); document.getElementById('lang-en')?.addEventListener('click', () => set('en')); apply(); start() }
  document.readyState == 'loading' ? addEventListener('DOMContentLoaded', go) : go()
})()
