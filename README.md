# Computer Shop — laboratoria 06–08

Projekt Next.js sklepu komputerowego. Laboratorium 08 zastępuje odczyt produktów z JSON relacyjną bazą PostgreSQL i Prisma ORM. Zachowuje kontrakt katalogu i szczegółów z laboratorium 07 oraz zawiera trwały koszyk, checkout, historię zamówień, analizę indeksu i atomową rezerwację stanu.

## Wersje i zależności

| Narzędzie | Wersja |
| --- | --- |
| Node.js | 24 LTS (`.nvmrc`: 24.22.1) |
| Next.js | 16.3.8 |
| React / React DOM | 19.2.8 |
| TypeScript | 5.9.3 |
| Prisma CLI / Client / adapter-pg | 7.10.1 (przypięte dokładnie) |
| PostgreSQL | 17 (`postgres:17`) |
| npm | lockfile v3 |

Prisma CLI i aplikacja używają tego samego PostgreSQL URL, ale osobnych konfiguracji połączenia: `prisma.config.ts` dla CLI, `PrismaPg` dla `PrismaClient`. Nie używamy klienta importowanego z `@prisma/client`; generator Prisma 7 tworzy klienta w `lib/generated/prisma`.

## Instalacja i uruchomienie

Skopiuj `.env.example` do `.env`, zachowując istniejący lokalny plik, jeśli go masz. Hasła w przykładzie są przeznaczone wyłącznie do lokalnego środowiska:

```bash
cp -n .env.example .env
npm ci
npm run db:up
npm run db:validate
npm run db:deploy
npm run db:generate
npm run db:seed
npm run dev
```

Wersja produkcyjna:

```bash
npm run build
npm run start
```

Docker Compose uruchamia PostgreSQL 17 na `127.0.0.1:5432`, z healthcheckiem `pg_isready` i nazwanym wolumenem `postgres_data`. Adres w `.env` łączy hosta z opublikowanym portem; inne kontenery tej sieci używają hosta `postgres`. `npm run db:stop` zatrzymuje usługę bez usuwania danych. Zwykły restart nie wymaga `docker compose down -v`; ta komenda usuwa dane wolumenu. Nie zmieniaj hasła lub głównej wersji obrazu dla istniejącego wolumenu bez planu migracji.

W repozytorium znajdują się `.env.example`, schemat, migracje i lockfile, ale nie `.env`, dane wolumenu ani wygenerowany `lib/generated/prisma`. Po zmianie schematu lokalny generator odtwarza klienta. `migrate dev` służy do przygotowania lokalnej migracji; `migrate deploy` stosuje zatwierdzoną historię migracji i jest poleceniem dla odtworzenia środowiska.

## Polecenia bazy i testów

```bash
npm run db:up
npm run db:validate
npm run db:generate
npm run db:migrate -- --create-only --name opis_zmiany
npm run db:migrate
npm run db:deploy
npm run db:seed
npm run db:stop

npm run lint
npm run test:integration
npm run test
npm run build
```

`npm run test:integration` wymaga `DATABASE_URL_TEST` kierującego do odrębnej bazy o nazwie zakończonej `_test`. Skrypt sprawdza adres przed użyciem, tworzy bazę testową, jeśli jej brakuje, stosuje wyłącznie zapisane migracje, uruchamia seed dwukrotnie, testy repozytorium i workflow koszyka/checkoutu, próbę rezerwacji oraz porównanie planów zapytania. Wymaga uprawnień PostgreSQL do utworzenia testowej bazy. Testy workflow używają wyłącznie tymczasowego użytkownika i produktów w bazie `_test`, a po zakończeniu sprzątają te rekordy.

Uruchom test integracyjny przed `npm run test`, jeśli `DATABASE_URL_TEST` jest ustawiony: zwykły Vitest również wykona wtedy testy repozytorium i potrzebuje zmigrowanej, seedowanej bazy `_test`. Bez tego adresu test integracyjny jest pomijany.

Zmiana stanu jednego, istniejącego produktu jest dostępna wyłącznie jako narzędzie lokalne:

```bash
npm run db:set-amount -- 1 12
```

Argumenty muszą być dodatnim ID i nieujemną ilością z zakresu PostgreSQL `int`; skrypt wymaga dokładnie jednego zmienionego rekordu. Zmiana stanu magazynowego nie jest publicznie dostępna; koszyk i checkout używają Server Actions.

## Model, relacje i ograniczenia

`Category` zawiera cztery stabilne kody (`cpu`, `gpu`, `ram`, `disk`) i relację jeden-do-wielu z `Product`. Product zachowuje identyfikator i pozostałe wartości z `data/products.json`; cena jest liczbą całkowitą groszy, data jest `timestamptz(3)`, a obrazy są lokalnymi plikami aplikacji. `nameSortKey` oblicza wspólna funkcja `nameSortKey()` używana wcześniej przez adapter JSON; SQL ustawia kolumnę z `COLLATE "C"`.

Historia migracji tworzy klucze główne, unikalny kod produktu, klucze obce i uzasadnione zapytaniami indeksy. Ręczne ograniczenia SQL wymuszają dozwolony kod kategorii, dodatnie ID, format kodu produktu, niepustą nazwę, nieujemną cenę i stan. Produkt wymaga istniejącej kategorii, a usunięcie kategorii lub produktu powiązanego z rekordem chronionym przez klucz obcy jest zablokowane. Ograniczenia w SQL nadal działają, gdy zapis omija kod aplikacji i walidację TypeScript.

Obecne modele `Cart`, `CartItem`, `Order` i `OrderItem` oraz ich ograniczenia są ponownie użyte; nie dodaję duplikatów ani nie zmieniam zastosowanych migracji. Nowa, addytywna migracja dodaje opcjonalny UUID `Order.checkoutKey` z unikalnym indeksem, bez zmiany lub usunięcia dotychczasowych zamówień.

### Koszyk i składanie zamówień

`User` zawiera wymagane pola Better Auth: tekstowe `id`, `name`, unikalny `email`, `emailVerified`, opcjonalne `image`, `createdAt` i `updatedAt`. Seed tworzy fikcyjne konto `lab08-demo@example.invalid` bez hasła; nie ma jeszcze sesji, dostawców logowania ani publicznego uwierzytelniania.

Relacja użytkownik–koszyk jest jeden-do-jednego (`Cart.userId` jest unikalne). `CartItem` używa klucza złożonego `(cartId, productId)`, więc ponowne dodanie produktu zwiększa ilość istniejącego wiersza. Formularze w katalogu, szczegółach produktu i koszyku zapisują zmiany przez Server Actions; wejście jest walidowane po stronie serwera. Ilość musi być od 1 do 99 i nie może przekraczać bieżącego stanu. Usunięcie koszyka kaskadowo usuwa pozycje, a produkt użyty w koszyku lub zamówieniu jest chroniony kluczem obcym `RESTRICT`.

Checkout sprawdza właściciela, niepusty koszyk, istniejące produkty i stan magazynowy, po czym w jednej transakcji `Serializable` atomowo zmniejsza stan warunkowym `UPDATE ... WHERE amount >= quantity`, zapisuje zamówienie i snapshoty, a na końcu czyści koszyk. Konflikty serializacji i naruszenia unikalności są ponawiane z ograniczoną liczbą prób. Formularz wysyła UUID klucza idempotencji, który zostaje zapisany przy zamówieniu: równoczesne lub ponowione żądanie z tym samym kluczem zwraca wcześniej utworzone zamówienie, nawet jeżeli użytkownik zdążył później napełnić koszyk. Numer zamówienia ma losowy, 112-bitowy składnik i jest chroniony istniejącym indeksem unikalnym. Błąd w dowolnym kroku wycofuje całą transakcję.

`/basket` pokazuje bieżące ceny i stan, umożliwia dodawanie, zwiększanie, zmniejszanie, ustawianie ilości i usuwanie produktów, oblicza sumę w groszach oraz pozwala złożyć zamówienie. Zmiany ponownie walidują stan i po zapisie odświeżają dotknięte strony. Baza pozostaje jedynym trwałym źródłem danych.

### Historia zamówień

Seed tworzy cztery zamówienia demonstracyjne z unikalnymi, stałymi numerami; checkout zapisuje nowe zamówienia ze statusem `PENDING`. `OrderItem` zachowuje nazwę, kod i cenę produktu z chwili zakupu oraz ilość i dokładne sumy w groszach. Kwoty są `BIGINT`, nie zmiennoprzecinkowymi złotymi; SQL wymusza dodatnią ilość, nieujemną cenę i zgodność sumy pozycji z ceną razy ilość. Suma całego zamówienia jest liczona i zapisywana jako całkowita liczba groszy. Przy prezentacji grosze pozostają `bigint` aż do formatowania.

Historia zachowuje także relację do produktu, a FK używa `ON DELETE RESTRICT`: usuwanie produktu powiązanego z pozycją zamówienia jest zablokowane. Kopie nazwy, kodu i ceny nadal pokazują stan z chwili zakupu, niezależnie od późniejszej zmiany bieżącego produktu. `/order-history` pokazuje wyłącznie zamówienia konta demonstracyjnego, sortuje je od najnowszych i wyświetla wartości zapisane w snapshotach.

## Seed i powtarzalność

`data/products.json` pozostaje wejściem dla importu i testów; działająca aplikacja nie odczytuje z niego katalogu. Seed najpierw waliduje całą tablicę za pomocą istniejącego walidatora, sprawdza 100 produktów i obecność wszystkich czterech kategorii, a następnie zapisuje dane w jednej transakcji. Upserty kategorii, produktów, konta, koszyka i czterech zamówień używają stabilnych kluczy; pozycje seedowanego koszyka i zamówień są odtwarzane w tej samej transakcji. Błąd walidacji lub zapisu nie pozostawia częściowo zaimportowanych danych. Ponowne uruchomienie daje tę samą zawartość demonstracyjną bez duplikatów i nie czyści bezwarunkowo pozostałych tabel.

Seed w Prisma 7 uruchamia się jawnie:

```bash
npm run db:seed
```

Migracja tworzy strukturę, `generate` odtwarza typowany klient, a seed zapisuje demonstracyjne rekordy — to trzy różne operacje. Transakcja importu zapewnia atomowość zapisu, ale nie zastępuje sprawdzenia całego pliku przed pierwszym zapisem.

## Repozytorium i zachowanie sklepu

`ProductRepository` zachowuje `getProducts(criteria)` i `getProductById(id)`. Filtrowanie kategorii i stanu oraz sortowanie wykonuje PostgreSQL, nie pamięciowe pobieranie całej tabeli. `sort=name` używa `nameSortKey ASC, id ASC`; `sort=newest` używa `date DESC, id ASC`. Reguły te wraz z `COLLATE "C"` zachowują kolejność UTF-8 z wcześniejszego repozytorium dla polskich znaków, różnych wielkości liter, form NFC/NFD i remisów. Mapowanie bazy do modelu domenowego zamienia kategorię na `type`, zachowuje cenę w groszach i serializuje datę przez `toISOString()`. `nameSortKey` nie wycieka do widoków.

Wcześniejsza walidacja parametrów URL nadal ogranicza zapytania do obsługiwanych filtrów. ID poza zakresem `1..2147483647` zwraca `null` bez zapytania ORM; nieznany prawidłowy ID to także `null`, poprawny pusty filtr to `[]`, a awaria bazy odrzuca Promise i trafia do istniejącej granicy błędu. Nie ma cichego fallbacku do JSON.

Katalog, szczegóły, metadane szczegółu, modal, rekomendacje, strony segmentowe, koszyk i historia zamówień czytają aktualną bazę przy obsłudze żądania. Odpowiednie Server Components wywołują `connection()` przed zapytaniem; nie ma `generateStaticParams` ani buforowania produktu, które ukrywałoby zapis po restarcie.

`/api/products` jest tylko do odczytu. Parametry `type`, `stock` i `sort` są walidowane; błędne zapytanie zwraca `400`, pusta lista `200 []`, a błąd bazy `500` bez ujawniania szczegółów wewnętrznych.

## Rozszerzenie: analiza indeksu

`npm run db:analyze-index` działa wyłącznie na `DATABASE_URL_TEST`. Tworzy 40 000 tymczasowych produktów, uruchamia `ANALYZE` i porównuje `EXPLAIN (ANALYZE, BUFFERS)` dla rzeczywistego kształtu zapytania katalogu: kategoria, dostępność, kolejność nazwy. W kontrolowanym porównaniu wyłącza indeks dostępności, aby wyizolować wpływ indeksu `(categoryCode, nameSortKey, id)`; indeksy są odtwarzane także w `finally`, a testowe rekordy usuwane.

Przykładowy lokalny pomiar 40 000 produktów:

| Plan | Strategia | Czas wykonania |
| --- | --- | --- |
| Bez indeksu kategorii/nazwy | indeks daty → filtr → jawne sortowanie | ok. 0,830 ms |
| Z indeksem kategorii/nazwy | skan indeksu w wymaganej kolejności, bez sortowania | ok. 0,666 ms |

W tym pomiarze różnica czasu jest niewielka i podatna na szum; mierzalny efekt indeksu to usunięcie sortowania. To jednorazowy wynik zależny od cache, sprzętu, statystyk i danych, nie gwarancja przyspieszenia w produkcji. Przy 100 rekordach sekwencyjny skan może być tańszy. Każdy dodatkowy indeks zajmuje miejsce i zwiększa koszt `INSERT`, `UPDATE` i `DELETE`; warto utrzymywać tylko indeksy uzasadnione zapytaniami i pomiarami.

## Rozszerzenie: atomowa rezerwacja stanu

`npm run db:test-reservation` przygotowuje tymczasowy produkt z jedną sztuką wyłącznie w bazie `_test`. Dwa niezależne połączenia PostgreSQL jednocześnie wykonują warunkowy zapis:

```sql
UPDATE "Product"
SET "amount" = "amount" - 1
WHERE "id" = $1 AND "amount" >= 1
RETURNING "id";
```

Warunek i dekrementacja są jedną operacją atomową; dokładnie jedno żądanie dostaje zmieniony wiersz, a drugie widzi brak sztuki. Nie ma sekwencji „odczytaj, potem bezwarunkowo zapisz”, która mogłaby sprzedać ostatnią sztukę dwukrotnie. Test sprząta wyłącznie własne ID i zawsze sprawdza wynik obu konkurencyjnych prób.

## Struktura projektu

```text
app/
  actions/cart.ts            walidowane Server Actions dla mutacji
  product-list/              katalog, szczegóły, rekomendacje i modal
  basket/page.tsx            seedowany koszyk demonstracyjny
  order-history/page.tsx     zamówienia i snapshoty cen
  api/products/route.ts      tylko do odczytu
components/                  layout, nawigacja i produkty
components/cart/             formularze dodawania, ilości i checkoutu
data/products.json           zwalidowane źródło importu (nie jest runtime storage)
lib/db.ts                    współdzielony serwerowy PrismaClient
lib/cart/                    serwis transakcyjny koszyka i checkoutu
lib/demo-user.ts             stałe bezpiecznego konta demonstracyjnego
lib/products/                kontrakt, walidacja, kryteria i repozytorium Prisma
prisma/
  schema.prisma
  migrations/                historia DDL oraz ręcznych ograniczeń SQL
  seed.ts
scripts/
  set-product-amount.ts      lokalna zmiana stanu produktu
  test-integration.ts        bezpieczny runner oddzielnej bazy
  test-reservation.ts        próba dwóch równoczesnych rezerwacji
  analyze-catalog-index.ts   porównanie EXPLAIN na większym zbiorze
tests/
  cart-form-input.test.ts
  integration/cart-workflow.test.ts
  integration/repository.test.ts
```

## Sprawdzone scenariusze

- Dwie migracje odtwarzają się na pustej bazie; ograniczenia CHECK i sortowanie `COLLATE "C"` są częścią historii migracji.
- Dwukrotny seed: 4 kategorie, 100 produktów, 1 konto i koszyk, 3 pozycje koszyka, 4 zamówienia.
- Integracyjne testy koszyka obejmują add/increment, zmianę ilości, usuwanie, błędne wejście, niedostępny produkt, ceny i sumy.
- Checkout integracyjnie weryfikuje pusty koszyk, brak użytkownika, nieaktualny stan, atomowe zmniejszenie, czyszczenie koszyka, snapshoty, rollback po awarii zapisu, równoczesne duplikaty i ponowienia z kluczem idempotencji.
- Integracja repozytorium: zgodność sortowania Unicode, daty z milisekundami, połączone filtry, brak ID, cena snapshotu, ograniczenia SQL i kaskada usuwania koszyka.
- Zmiana stanu przez skrypt jest widoczna w katalogu i szczegółach, przeżywa restart aplikacji i kontenera, a ilość ujemna jest odrzucana. Stan demonstracyjnego produktu po weryfikacji został przywrócony do `data/products.json`.
- Dwie jednoczesne rezerwacje ostatniej sztuki: dokładnie jedna udana.
- Analiza planu porównuje indeks na 40 000 kontrolowanych rekordów.

Sprawdzone lokalnie: `npm run lint`, `npx tsc --noEmit`, `npm run test`, `npm run test:integration`, `npm run db:validate`, `npm run db:deploy` i `npm run build` przechodzą. Testy integracyjne obejmują 7 testów repozytorium i 12 testów koszyka/checkoutu, a runner dodatkowo sprawdza atomową rezerwację i plan zapytania. Build renderuje stronę główną statycznie, a strony czytające produkty dynamicznie na żądanie.

## Najważniejsze decyzje

- **Kontener, wolumen, baza:** kontener jest uruchomionym procesem PostgreSQL, nazwany wolumen przechowuje pliki danych poza cyklem życia kontenera, a baza to logiczny zbiór schematów i tabel w tym procesie. `pg_isready` potwierdza gotowość do połączeń, nie poprawność schematu ani sukces migracji.
- **CLI, generator, adapter:** konfiguracja CLI wskazuje schemat, migracje, seed i URL; generator tworzy klienta z typami dla schematu; adapter konfiguruje runtime połączenie z PostgreSQL. Żaden z tych elementów nie waliduje automatycznie danych wejściowych użytkownika.
- **Połączenie:** klient aplikacji jest `server-only` i współdzielony między renderowaniami oraz przeładowaniami modułów w development. Seed i skrypty tworzą własne klienty i zamykają je w `finally`.
- **Ochrona przeglądarki:** `server-only` blokuje import modułu bazy do Client Component; widoki otrzymują wyłącznie jawnie mapowane dane domenowe.
- **Trwałość i błędy:** zmiana produktu jest zapisem PostgreSQL, wolumenem utrwalona; brak bazy to błąd, nie pusty katalog. Lokalne narzędzie zapisu nie jest publicznym API.
- **Snapshot zamówienia:** suma w koszyku jest wyliczana z bieżących cen; pozycja zamówienia i suma zamówienia są zapisywane z ceną z chwili zakupu. Stare zamówienie nie zmienia wartości po zmianie ceny katalogowej.
- **Renderowanie na żądanie:** poprawny zapis nie wystarczyłby przy statycznie prerenderowanej albo buforowanej stronie. `connection()` wraz z brakiem cache powoduje odczyt aktualnego rekordu przy następnym żądaniu.
- **Ograniczenia typu:** typy TypeScript opisują kod aplikacji, nie niezaufane wejście; JSON jest walidowany przed seedem, a kluczowe reguły są także wymuszane w PostgreSQL.
- **Transakcja:** spina wielowierszowy seed atomowo; nie wykrywa sama niepoprawnego pliku i nie zastępuje walidacji przed rozpoczęciem zapisu.
