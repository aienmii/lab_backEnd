# Computer Shop — laboratoria 06–10

Projekt Next.js sklepu komputerowego. Laboratorium 08 zastępuje odczyt produktów z JSON relacyjną bazą PostgreSQL i Prisma ORM, a laboratorium 09 dodaje logowanie GitHub OAuth oraz koszyk przypisany do uwierzytelnionego użytkownika. Projekt zachowuje kontrakt katalogu i szczegółów z laboratorium 07 oraz zawiera checkout, historię zamówień, analizę indeksu i atomową rezerwację stanu.

## Wersje i zależności

| Narzędzie | Wersja |
| --- | --- |
| Node.js | 24 LTS (`.nvmrc`: 24.22.1) |
| Next.js | 16.3.8 |
| React / React DOM | 19.2.8 |
| TypeScript | 5.9.3 |
| Prisma CLI / Client / adapter-pg | 7.10.1 (przypięte dokładnie) |
| Better Auth / adapter Prisma / CLI | 1.7.7 / 1.7.14 / 1.7.7 |
| PostgreSQL | 17 (`postgres:17`) |
| npm | lockfile v3 |

Prisma CLI i aplikacja używają tego samego PostgreSQL URL, ale osobnych konfiguracji połączenia: `prisma.config.ts` dla CLI, `PrismaPg` dla `PrismaClient`. Nie używamy klienta importowanego z `@prisma/client`; generator Prisma 7 tworzy klienta w `lib/generated/prisma`.

## Instalacja i uruchomienie

Skopiuj `.env.example` do `.env`, zachowując istniejący lokalny plik, jeśli go masz. `cp -n` nie uzupełnia istniejącego pliku: jeśli `.env` pochodzi z wcześniejszego laboratorium, dopisz do niego nowe zmienne uwierzytelniania pokazane poniżej. Hasła w przykładzie są przeznaczone wyłącznie do lokalnego środowiska:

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

Przed uruchomieniem ustaw lokalnie `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`,
`GITHUB_CLIENT_ID` i `GITHUB_CLIENT_SECRET` z `.env.example`. Ustaw lokalny adres
`BETTER_AUTH_URL=http://localhost:3000`. Wygeneruj sekret poleceniem
`openssl rand -base64 32`; nie umieszczaj go ani danych OAuth w repozytorium.
Utwórz GitHub OAuth App z homepage `http://localhost:3000` i callbackiem
`http://localhost:3000/api/auth/callback/github`. Nie dodawaj prefiksu
`NEXT_PUBLIC_` do sekretów.

Dokumentacja wykorzystana do integracji: [Better Auth z Next.js](https://www.better-auth.com/docs/integrations/next-js),
[adapter Prisma](https://www.better-auth.com/docs/adapters/prisma),
[logowanie społecznościowe](https://www.better-auth.com/docs/authentication/social-sign-on)
i [rejestracja GitHub OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app).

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

`User`, `Session`, `Account` i `Verification` są modelami Better Auth. Uwierzytelnianie GitHub działa przez `lib/auth.ts` i `app/api/auth/[...all]/route.ts`; pomocniczy `auth.ts` w katalogu głównym udostępnia tę samą konfigurację CLI bez klienta bazy. Sesje pozostają w PostgreSQL, a cache sesji w cookie jest wyłączony. Migracja `20261202140000_better_auth` jest addytywna i nie zmienia wcześniejszych migracji ani istniejących użytkowników.

Relacja użytkownik–koszyk jest jeden-do-jednego (`Cart.userId` jest unikalne). Właściciel nie pochodzi z formularza: każda Server Action wywołuje `getCurrentSession()` w `lib/auth-session.ts` i przekazuje `session.user.id` do serwisu. Odczyt i każda mutacja filtrują dane po tej tożsamości; brak lub nieważność sesji nie wykonuje zapisu. `CartItem` używa klucza złożonego `(cartId, productId)`, więc ponowne dodanie produktu zwiększa ilość istniejącego wiersza. Ilość musi być od 1 do 99, czego pilnuje walidacja serwera i ograniczenie SQL. Przy zmianie stanu magazynowego można zmniejszyć istniejącą nadmiarową ilość albo usunąć pozycję. Usunięcie koszyka kaskadowo usuwa pozycje, a produkt użyty w koszyku lub zamówieniu jest chroniony kluczem obcym `RESTRICT`.

Checkout sprawdza właściciela, niepusty koszyk, istniejące produkty i stan magazynowy, po czym w jednej transakcji `Serializable` atomowo zmniejsza stan warunkowym `UPDATE ... WHERE amount >= quantity`, zapisuje zamówienie i snapshoty, a na końcu czyści koszyk. Konflikty serializacji i naruszenia unikalności są ponawiane z ograniczoną liczbą prób. Formularz wysyła UUID klucza idempotencji, który zostaje zapisany przy zamówieniu: równoczesne lub ponowione żądanie z tym samym kluczem zwraca wcześniej utworzone zamówienie, nawet jeżeli użytkownik zdążył później napełnić koszyk. Numer zamówienia ma losowy, 112-bitowy składnik i jest chroniony istniejącym indeksem unikalnym. Błąd w dowolnym kroku wycofuje całą transakcję.

`/basket` wymaga zalogowania i pokazuje wyłącznie koszyk bieżącego użytkownika; brak rekordu koszyka oznacza pusty koszyk. Widok pokazuje zdjęcie, aktualne ceny i stan, umożliwia dodawanie, zwiększanie, zmniejszanie, ustawianie ilości i usuwanie produktów, oblicza sumę w groszach oraz pozwala złożyć zamówienie. Wylogowanie unieważnia sesję, ale zachowuje koszyk do następnego zalogowania. Zmiany ponownie walidują stan i po zapisie odświeżają dotknięte strony. Baza pozostaje jedynym trwałym źródłem danych.

### Historia zamówień

Checkout zapisuje nowe zamówienia ze statusem `PENDING`. `OrderItem` zachowuje nazwę, kod i cenę produktu z chwili zakupu oraz ilość i dokładne sumy w groszach. Kwoty są `BIGINT`, nie zmiennoprzecinkowymi złotymi; SQL wymusza dodatnią ilość, nieujemną cenę i zgodność sumy pozycji z ceną razy ilość. Suma całego zamówienia jest liczona i zapisywana jako całkowita liczba groszy. Przy prezentacji grosze pozostają `bigint` aż do formatowania.

Historia zachowuje także relację do produktu, a FK używa `ON DELETE RESTRICT`: usuwanie produktu powiązanego z pozycją zamówienia jest zablokowane. Kopie nazwy, kodu i ceny nadal pokazują stan z chwili zakupu, niezależnie od późniejszej zmiany bieżącego produktu. `/order-history` wymaga sesji i pobiera zamówienia wyłącznie dla jej `user.id`.

## Seed i powtarzalność

`data/products.json` pozostaje wejściem dla importu i testów; działająca aplikacja nie odczytuje z niego katalogu. Seed najpierw waliduje całą tablicę za pomocą istniejącego walidatora, sprawdza 100 produktów i obecność wszystkich czterech kategorii, a następnie zapisuje kategorie i produkty w jednej transakcji. Nie tworzy, nie aktualizuje ani nie usuwa użytkowników, sesji, koszyków ani zamówień, więc ponowne uruchomienie nie narusza danych autoryzacji.

Seed w Prisma 7 uruchamia się jawnie:

```bash
npm run db:seed
```

Migracja tworzy strukturę, `generate` odtwarza typowany klient, a seed importuje katalog — to trzy różne operacje. Transakcja importu zapewnia atomowość zapisu, ale nie zastępuje sprawdzenia całego pliku przed pierwszym zapisem.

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
  basket/page.tsx            koszyk właściciela z bieżącej sesji
  order-history/page.tsx     zamówienia i snapshoty cen
  api/products/route.ts      tylko do odczytu
components/                  layout, nawigacja i produkty
components/cart/             formularze dodawania, ilości i checkoutu
data/products.json           zwalidowane źródło importu (nie jest runtime storage)
lib/db.ts                    współdzielony serwerowy PrismaClient
lib/cart/                    serwis transakcyjny koszyka i checkoutu
lib/auth.ts                  Better Auth z adapterem Prisma
lib/auth-session.ts          sesja z nagłówków bieżącego żądania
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
  verify-ab-http.ts          test A/B przez HTTP na działającym `next start` (`npm run verify:ab`)
tests/
  cart-form-input.test.ts
  integration/cart-workflow.test.ts
  integration/repository.test.ts
  integration/session-authorization.test.ts   A/B na prawdziwych sesjach w PostgreSQL
```

## Sprawdzone scenariusze

- Cztery migracje odtwarzają się na pustej bazie; ograniczenia CHECK i sortowanie `COLLATE "C"` są częścią historii migracji.
- Dwukrotny seed aktualizuje 4 kategorie i 100 produktów bez dotykania tabel użytkowników, sesji, koszyków ani zamówień.
- Testy integracyjne sprawdzają izolację dwóch właścicieli, równoległe dodawanie oraz limit ilości wymuszany przez PostgreSQL.
- Integracyjne testy koszyka obejmują add/increment, zmianę ilości, usuwanie, błędne wejście, niedostępny produkt, ceny i sumy.
- Checkout integracyjnie weryfikuje pusty koszyk, brak użytkownika, nieaktualny stan, atomowe zmniejszenie, czyszczenie koszyka, snapshoty, rollback po awarii zapisu, równoczesne duplikaty i ponowienia z kluczem idempotencji.
- Testy Server Actions sprawdzają, że zmiana `userId` w formularzu nie wpływa na właściciela, a brak zweryfikowanej sesji odrzuca zapis.
- `tests/auth-session.test.ts` sprawdza opakowanie sesji na mocku Better Auth; prawdziwe sesje w PostgreSQL (fałszywe, wygasłe, unieważnione cookie, wylogowanie, „wyloguj wszędzie”) pokrywa `tests/integration/session-authorization.test.ts`, a przez HTTP `npm run verify:ab`.
- Integracja repozytorium: zgodność sortowania Unicode, daty z milisekundami, połączone filtry, brak ID, cena snapshotu, ograniczenia SQL i kaskada usuwania koszyka.
- Zmiana stanu przez skrypt jest widoczna w katalogu i szczegółach, przeżywa restart aplikacji i kontenera, a ilość ujemna jest odrzucana. Stan demonstracyjnego produktu po weryfikacji został przywrócony do `data/products.json`.
- Dwie jednoczesne rezerwacje ostatniej sztuki: dokładnie jedna udana.
- Analiza planu porównuje indeks na 40 000 kontrolowanych rekordów.

Sprawdzone lokalnie dla laboratorium 09: `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run test:integration`, `npx prisma validate` i `npm run build` przechodzą. Ostatni pełny zestaw zawiera 110 testów; runner integracyjny potwierdził 33 testy, ponowny seed, migracje, atomową rezerwację i plan zapytania. Build renderuje stronę główną statycznie, a chronione strony oraz strony czytające produkty dynamicznie na żądanie.

## Lab 09 — kontrola wymagań

### Co było zepsute, co zrobiono i dlaczego

Kod Lab 09 był już w dużej mierze napisany, więc zamiast pisać go od nowa najpierw go zmierzyłem (tsc, lint, testy, build, żywa baza, żywy serwer). Znalezione i naprawione problemy:

| Problem | Naprawa i uzasadnienie |
| --- | --- |
| **Migracja `20261202140000_better_auth` nie była zapisana w `_prisma_migrations`** głównej bazy, choć tabele Better Auth istniały. `prisma migrate deploy` na tej bazie by się wywrócił (próba ponownego `CREATE TABLE`). | Porównałem żywą bazę ze schematem (`prisma migrate diff` — zero różnic), odtworzyłem wszystkie 4 migracje na pustej bazie tymczasowej (wynik identyczny, baza usunięta), po czym wykonałem `prisma migrate resolve --applied 20261202140000_better_auth`. Dane (użytkownicy, sesje, zamówienia, 100 produktów) pozostały nietknięte; `migrate status` → „up to date”. Nie użyłem `migrate reset`, bo skasowałby prawdziwe konto GitHub i zamówienia. |
| Testy „fałszywego cookie / unieważnionej sesji” używały mocka API Better Auth, więc nie dowodziły niczego o prawdziwej sesji. | Nowy `tests/integration/session-authorization.test.ts` (10 testów) używa prawdziwego `lib/auth`, prawdziwych wierszy `Session` w PostgreSQL i ręcznie podpisanych cookie. Mockowane są tylko `server-only`, `next/headers` i `next/cache`. |
| Brak testu przez HTTP — tylko wywołania funkcji. | `npm run verify:ab` (`scripts/verify-ab-http.ts`) odtwarza dokładnie to żądanie, które wysyła przeglądarka (POST Server Action z nagłówkiem `Next-Action`, ciasteczko sesji) na działający `next start`. |
| `/basket` i `/order-history` przy awarii bazy dawały domyślną stronę błędu Next.js. | `app/basket/error.tsx` i `app/order-history/error.tsx` z przyciskiem „Spróbuj ponownie”; komunikat mówi wprost, że awaria bazy to nie pusty koszyk. |
| Pole ilości nie ostrzegało, gdy ilość w koszyku przekracza aktualny stan lub produkt jest niedostępny. | `CartItemControls` pokazuje `role="alert"`, ustawia `aria-invalid` i `aria-describedby`; maksimum pola = `min(99, stan)`. |
| Brak rozszerzenia „sesje na wielu urządzeniach”. | Przycisk „Wyloguj wszędzie” (`authClient.revokeSessions()`) + testy. |
| Brak jawnej polityki współbieżnych `set`/`remove`. | Polityka opisana poniżej i przetestowana. |

## Lab 09 — kontrakt, polityki i dowody

### Konfiguracja GitHub OAuth i migracje

- GitHub OAuth App: Homepage `http://localhost:3000`, Authorization callback URL `http://localhost:3000/api/auth/callback/github`. Handler Better Auth jest w `app/api/auth/[...all]/route.ts`.
- Zakres: `user:email` (`lib/auth-config.ts`). Sprawdzony na żywo: `POST /api/auth/sign-in/social` zwraca adres GitHuba z `redirect_uri=http://localhost:3000/api/auth/callback/github` i `scope` zawierającym `user:email` (na liście pojawia się dwa razy — domyślny plus skonfigurowany; nieszkodliwe).
- Zmienne w `.env` (szablon: `.env.example`, bez sekretów): `BETTER_AUTH_SECRET` (min. 32 znaki; `openssl rand -base64 32`), `BETTER_AUTH_URL=http://localhost:3000`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`. Żadna nie ma prefiksu `NEXT_PUBLIC_`. Brak zmiennej kończy się czytelnym błędem przy starcie.
- Sesje są w tabeli `Session` w PostgreSQL; `session.cookieCache.enabled = false`, więc każde żądanie sprawdza rekord w bazie i unieważnienie działa natychmiast.
- Migracje (kolejno): `catalog` → `cart_orders` → `checkout_idempotency` → `better_auth`. Odtwarzanie od zera: `npm run db:deploy`. Schemat tabel Better Auth można odtworzyć/porównać poleceniem `npx auth generate --config ./auth.ts --adapter prisma --output auth.prisma --yes` (plik wynikowy jest tylko do porównania, nie jest częścią projektu).
- Kluczowe ograniczenia: `Cart.userId` jest `UNIQUE` i kluczem obcym do `User.id` (łańcuch znaków, bo Better Auth generuje własne identyfikatory — nie liczby); `CartItem` ma klucz główny `(cartId, productId)` i `CHECK ("quantity" BETWEEN 1 AND 99)` (`CartItem_quantity_range`); `Order.userId` → `ON DELETE RESTRICT`.

### Kontrakt operacji koszyka

Właściciel nigdy nie jest argumentem od klienta. Nazwy z handoutu → kod:

| Operacja z handoutu | Kod | Zachowanie |
| --- | --- | --- |
| `getMyCart()` | `cartService.getCart(userId)` (`lib/cart/service.ts`), wołane z `app/basket/page.tsx` | Zwraca pozycje i sumę (grosze, `bigint`) wyłącznie koszyka właściciela sesji; brak koszyka = pusty. |
| `addProduct(productId)` | `addProductAction` → `cartService.addProduct(productId, session.user.id)` | Atomowo tworzy koszyk i/lub pozycję albo zwiększa ilość o 1; odrzuca > stanu lub > 99. |
| `setQuantity(productId, quantity)` | `updateCartItemAction` (intencje `set`, `increase`, `decrease`) → `cartService.updateItem` | Ustawia ilość 1–99, nie większą niż stan; nie tworzy pozycji, której nie ma. |
| `removeItem(productId)` | `updateCartItemAction` (intencja `remove`) → `cartService.updateItem` | Usuwa pozycję; zawsze dozwolone, także gdy produkt wyszedł ze stanu. |

Identyfikatorem pozycji jest `(cartId, productId)`, a `cartId` pochodzi z koszyka właściciela sesji — nie ma identyfikatora pozycji, który klient mógłby podmienić. Cena nigdy nie jest przyjmowana od klienta: serwis czyta `Product.price` (liczba całkowita groszy) z bazy. Wejście z formularza jest walidowane przed użyciem (`readProductId`, `readQuantity`), błędy są zamieniane w kontrolowane komunikaty.

### Polityka ilości

- Dozwolone: liczba całkowita 1–99 i nie więcej niż aktualny stan (`INSUFFICIENT_STOCK` w przeciwnym razie). Powtórne dodanie zwiększa ilość o 1.
- `0`, wartości ujemne, ułamki, `1e2`, tekst i liczby spoza `safe integer` są odrzucane; usunięcie to osobna operacja, a nie ilość 0.
- Zmniejszenie i usunięcie są dozwolone także wtedy, gdy ilość w koszyku przekracza obecny stan (stan mógł spaść po dodaniu). Zwiększenie i `set` ponad stan — nie.
- Koszyk **nie rezerwuje** stanu; stan jest zmniejszany dopiero atomowo przy checkoucie. Dwa koszyki mogą więc zawierać ostatnią sztukę, a przy checkoucie wygra dokładnie jeden.
- Granica 1–99 jest wymuszona dwa razy: w serwerze i w SQL (`CartItem_quantity_range`), więc ominięcie aplikacji nic nie daje.

### Atomowość i współbieżność

Mutacje działają w transakcji `Serializable` z maksymalnie 4 próbami przy konfliktach (`P2034`, `P2002`) i krótkim opóźnieniem. Dzięki temu dwa równoległe `addProduct` tego samego użytkownika dają +2, a nie +1, a dwa konta walczące o ostatnią sztukę daje dokładnie jednego zwycięzcę.

Polityka konfliktów (świadomie wybrana i przetestowana): **wygrywa ostatni zatwierdzony zapis**.
- `set`/`set` równolegle → wynik to jedna z żądanych wartości, nigdy wartość pośrednia ani błąd integralności.
- `set`/`remove` → jeżeli `remove` zatwierdzi się pierwszy, późniejszy `set` zwraca `ITEM_NOT_IN_CART` i **nie wskrzesza** usuniętego wiersza; jeżeli pierwszy zatwierdzi się `set`, `remove` go usuwa.
- Zablokowanie przycisku w interfejsie nie rozwiązuje problemu — dotyczy jednej karty, a drugie urządzenie, druga karta lub skrypt nadal wyślą równoległe żądanie. Gwarancją jest transakcja po stronie serwera.

### Gdzie dokładnie ustalany jest właściciel

1. `lib/auth-session.ts` — `getCurrentSession()` wywołuje `auth.api.getSession({ headers: await headers() })`. Better Auth weryfikuje podpis ciasteczka i szuka rekordu w tabeli `Session`. To jedyne miejsce, w którym tożsamość powstaje.
2. `app/actions/cart.ts` — każda akcja (`addProductAction`, `updateCartItemAction`, `checkoutAction`) wywołuje `getCurrentSession()`; bez sesji zwraca komunikat „Zaloguj się…” i **nic nie zapisuje**. Do serwisu trafia wyłącznie `session.user.id`.
3. `app/basket/page.tsx` i `app/order-history/page.tsx` — to samo dla odczytu; `cartService.getCart(session.user.id)`, zamówienia filtrowane po `session.user.id`.
4. `lib/cart/service.ts` — każde zapytanie jest zawężone do koszyka tego `userId`.

### Wyniki testów A/B

Wszystko poniżej uruchomione pod Node 24.23.0 w czystej kopii projektu (`npm ci`, bez `node_modules` z hosta, host ma domyślnie Node 26).

**Testy z prawdziwą sesją w bazie** (`tests/integration/session-authorization.test.ts`, 10/10):
- podrobione, niepodpisane, zmanipulowane i podpisane-nieznane ciasteczko → brak sesji, brak zapisu;
- `userId`, `cartId` i `price` wstrzyknięte w formularz są ignorowane, a właścicielem jest użytkownik z sesji;
- A nie może odczytać ani zmienić pozycji B (`set`, `remove`, `increase`, `decrease` → „Tego produktu nie ma w koszyku.”);
- sesja usunięta z bazy jest odrzucana od razu (cookieCache wyłączony); sesja wygasła też;
- zwykłe wylogowanie kończy tylko bieżącą sesję, koszyk zostaje, po ponownym logowaniu wraca;
- `revokeSessions` kończy wszystkie sesje użytkownika i żadnej obcej;
- równoległe dodawanie z dwóch sesji; wyścigi `set`/`set` i `set`/`remove`;
- checkout dotyczy wyłącznie koszyka właściciela sesji.

**Test przez HTTP na działającym serwerze** (`npm run verify:ab`, 20/20). Uruchomienie: `npm run build`, następnie w jednym terminalu `DATABASE_URL="$DATABASE_URL_TEST" npm run start`, w drugim `npm run verify:ab`. Skrypt odmawia pracy na bazie, której nazwa nie kończy się na `_test`; tworzy fikcyjnych użytkowników A i B oraz produkty i sprząta po sobie. Scenariusze: podrobione ciasteczko, A dodaje z wstrzykniętymi `userId`/`cartId`/ceną (zignorowane), B dodaje dwa razy, A próbuje `set`/`increase`/`decrease`/`remove` na pozycji B (4× odmowa), ilości `0`, `-1`, `1.5`, `100`, `abc`, `1e2`, `9999999999999999999` (odrzucone), produkt `0` i nieistniejący, żądanie z obcym `Origin` (odrzucone przez Next.js, HTTP 500), sesja usunięta w bazie (odmowa), ponowne logowanie (koszyk przywrócony).

**Obejście SQL** (`tests/integration/cart-workflow.test.ts`): surowy `UPDATE "CartItem" SET "quantity" = 0` oraz `= 100` w PostgreSQL jest odrzucany przez `CartItem_quantity_range`, a ilość pozostaje 1.

**Pozostałe zestawy:** `npm test` — 110 testów (wliczając integracyjne po ustawieniu `DATABASE_URL_TEST`), `npm run test:integration` — 33 testy plus migracje, podwójny seed, próba rezerwacji i plan zapytania, `npx tsc --noEmit`, `npm run lint`, `npm run build` — bez błędów.

**Sprawdzone ręcznie na `next start`:** `/`, `/product-list`, `/basket` → 200; anonimowy `/basket` pokazuje logowanie; `/api/auth/get-session` → `null`; `sign-in/social` zwraca poprawny adres GitHuba; zewnętrzny `callbackURL` → 403; wylogowanie z obcym `Origin` i ciasteczkiem → 403 `INVALID_ORIGIN`.

### Rozszerzenia

Handout wymaga podstawy i co najmniej jednego rozszerzenia; wszystkie cztery są wykonane:

| Rozszerzenie | Status | Dowód |
| --- | --- | --- |
| Checkout transakcyjny | Gotowe | Transakcja `Serializable`, warunkowy `UPDATE ... WHERE amount >= quantity`, snapshoty cen, klucz idempotencji, rollback; `cart-workflow.test.ts`. |
| Historia zamówień | Gotowe | `/order-history` filtruje po `session.user.id` (nie przyjmuje identyfikatora użytkownika ani zamówienia od klienta); test, że checkout jest ograniczony do właściciela sesji; test, że snapshot (nazwa, kod, cena) nie zmienia się po zmianie produktu. |
| Sesje na wielu urządzeniach | Gotowe | „Wyloguj wszędzie” (`components/AuthControls.tsx`, `authClient.revokeSessions()`); testy: kończy wszystkie sesje użytkownika, nie rusza cudzych; zwykłe wylogowanie kończy tylko bieżącą. |
| Współbieżne mutacje | Gotowe | Jawna polityka „ostatni zatwierdzony zapis wygrywa” + testy `add`/`add`, `set`/`set`, `set`/`remove` i walka o ostatnią sztukę. |

### Do wyjaśnienia (odpowiedzi na pytania z handoutu)

- **Dowód OAuth a autoryzacja w sklepie.** GitHub potwierdza tylko, kim jest osoba. To, czy wolno jej czytać dany koszyk, rozstrzyga sklep: koszyk jest wybierany przez `session.user.id`, nigdy przez dane od klienta.
- **`accountId` GitHuba, `user.id` i token sesji** to trzy różne rzeczy: `Account.accountId` to identyfikator w GitHubie, `User.id` to klucz użytkownika w naszej bazie (i klucz obcy koszyka), token sesji to tajny, podpisany bilet w ciasteczku wskazujący wiersz `Session`. Koszyk wiążemy z `User.id`, bo to stabilny klucz naszej bazy, niezależny od dostawcy.
- **`"use server"` to nie autoryzacja.** Server Action jest publicznym punktem HTTP: każdy może odtworzyć żądanie (zrobił to `verify:ab`). Dlatego każda akcja sama sprawdza sesję.
- **Ukryty przycisk niczego nie chroni**, bo żądanie można wysłać bez interfejsu; ukrycie jest tylko wygodą.
- **Podmiana `itemId`/`productId`.** Pozycja jest szukana w koszyku właściciela sesji, więc cudzy identyfikator daje „Tego produktu nie ma w koszyku.”, a nie zmianę cudzych danych.
- **Unikalna para `(cartId, productId)` nie zastępuje sprawdzenia właściciela** — pilnuje tylko tego, by w jednym koszyku nie było duplikatów; nie wie, kto wysyła żądanie.
- **Cena od klienta jest niezaufana**: serwer czyta cenę z bazy w groszach (`Int`/`BigInt`), a suma jest liczona po stronie serwera.
- **Bezpieczeństwo OAuth/CSRF:** parametr `state` i weryfikacja `Origin` w Better Auth (nie ma `disableCSRFCheck`), `callbackURL` tylko z zaufanego origin, wymiana kodu po stronie serwera, sekrety wyłącznie po stronie serwera, Server Actions odrzucają żądania z obcym `Origin`.


### Źródła

[Better Auth — Next.js](https://www.better-auth.com/docs/integrations/next-js), [Better Auth — GitHub](https://www.better-auth.com/docs/authentication/github), [Better Auth — sesje](https://www.better-auth.com/docs/concepts/session-management), [Better Auth — bezpieczeństwo](https://www.better-auth.com/docs/reference/security), [GitHub — OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app), [Next.js — uwierzytelnianie](https://nextjs.org/docs/app/guides/authentication), [Prisma — migracje: baselining/resolve](https://www.prisma.io/docs/orm/prisma-migrate/workflows/baselining).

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

# Lab 10 — wdrożenie i utrzymanie

## Status i informacje operacyjne

| Pole | Wartość |
| --- | --- |
| Gałąź robocza | `lab10` |
| Produkcyjna gałąź GitHub | `main` |
| Stabilny adres aplikacji | Do uzupełnienia po utworzeniu projektu Vercel |
| SHA odebranej wersji | Do uzupełnienia po scaleniu i faktycznym deployu |
| Region aplikacji | Do wyboru w projekcie Vercel; wybierać blisko zdalnej bazy |
| Region bazy | Do odczytu z panelu wybranego dostawcy PostgreSQL |
| Node.js | `24.x` lokalnie i w CI; Vercel używa `engines.node = ^24.0.0` |
| Runtime bazodanowy | Node.js; moduł Prisma/pg nie jest konfigurowany jako Edge Runtime |
| Produkcyjna baza | Oddzielna zdalna baza PostgreSQL 17, bez Docker Compose |
| Preview | Wyłączone lub osobna baza i osobne sekrety |

## Kolejność wydania

1. Przygotuj lokalnie i sprawdź czysty checkout:

```bash
npm ci
npx --no-install prisma generate
npm run lint
npm run test
npm run test:integration
npm run build
npx --no-install prisma migrate status
```

`migrate status` i `migrate deploy` są kontrolowanymi operacjami operatora, nie częścią budowania ani testowego builda Preview.

2. W utworzonym projekcie Vercel ustaw:
   - Production Branch: `main`
   - Framework Preset: Next.js
   - Install Command: `npm ci`
   - Build Command: `npm run build`
   - Node.js: `24.x`
   - Environment: osobne wartości Production; Preview pozostaje wyłączone lub ma osobne sekrety i bazę testową.

3. W sekretach Vercel ustaw dokładnie:
   - `DATABASE_URL`
   - `BETTER_AUTH_URL`
   - `BETTER_AUTH_SECRET`
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - opcjonalnie `BETTER_AUTH_TRUSTED_ORIGINS`

4. Utwórz osobną GitHub OAuth App dla Production. Homepage i `Authorization callback URL` muszą wskazywać stabilną domenę HTTPS:

```text
Homepage: https://STABILNA-DOMENA
Callback: https://STABILNA-DOMENA/api/auth/callback/github
```

Nie używaj domeny Preview ani localhost w produkcyjnej OAuth App. `BETTER_AUTH_URL` musi być identyczny ze stabilną domeną, a `BETTER_AUTH_TRUSTED_ORIGINS` może zawierać tylko wybrane, konkretne HTTPS origins.

## Zdalna baza i migracje

Proces operatora dla pustej bazy:

```bash
# Najpierw sprawdź wyświetlony host i bazę bez wyświetlania całego connection stringa.
npx --no-install prisma migrate status
npx --no-install prisma migrate deploy
npx --no-install prisma migrate status
npx --no-install prisma db seed
```

Przed wykonaniem ustaw `DATABASE_URL` w bieżącej sesji na adres migracyjny z rolą DDL. Rola aplikacji może mieć prawa odczytu i zapisu do tabel oraz sekwencji, ale nie musi mieć prawa tworzenia schematu. Po rolach utworzonych przez migrację nadaj prawa na nowo utworzone tabele i sekwencje. `prisma migrate deploy` stosuje historię i nie generuje klienta ani nie wykrywa pełnego driftu. `prisma generate` jest osobnym krokiem budowania.

Seed jest jednorazowym zasileniem katalogu: tworzy 4 kategorie i 100 produktów, a nie usuwa użytkowników, sesji, koszyków ani zamówień. Ponowne uruchomienie jest bezpieczne dla danych autoryzacji i nie tworzy duplikatów katalogu.

Migrate deploy nie należy uruchamiać z uprawnieniami aplikacji w automatycznym buildzie Preview ani w `postinstall`. Preview nie używa wspólnej bazy Production i nie generuje migracji podczas każdego builda.

## Budowanie i kontrola jakości

Repozytorium zawiera:

- `.github/workflows/ci.yml` — Node.js 24, PostgreSQL 17, `npm ci`, generator, lint, testy, test integracyjny i build;
- `vercel.json` — Next.js, `npm ci`, kontrolowany build `npm run build`;
- `package.json` — osobny `build:app` dla procesu CI, `build` wykonuje `prisma generate && next build`;
- `.env.example` — nazwy i przykładowe lokalne wartości, bez sekretów;
- `.nvmrc` — Node.js 24.

Build generuje Prisma Client ze schematem pochodzącym z zatwierdzonych plików. Klient nie pochodzi z lokalnego komputera ani pamięci cache; wygenerowany katalog nie jest wersjonowany.

Publikację wykonuje się kontrolowaną czynnością dla zatwierdzonych commitu, po pozytywnym CI i ukończonych migracjach. GitHub Actions działa jako automatyczny kontroler jakości, ale nie zastępuje sprawdzenia SHA faktycznie wdrożonego przez Vercel.

## Stabilne OAuth i trwałość

W produkcji Better Auth używa `BETTER_AUTH_URL` i dokładnej listy `trustedOrigins`. Localhost i Preview nie są dodawane automatycznie. Sesja jest zapisywana w PostgreSQL, cache cookie sesji jest wyłączony. Wylogowanie usuwa bieżącą sesję; ponowne logowanie zwraca ten sam koszyk użytkownika. Każda operacja serwera ponownie ustala właściciela z sesji i filtruje koszyk oraz zamówienia po `session.user.id`.

Tylko katalog jest publiczny. Koszyk i historia wymagają sesji, a podmiana identyfikatorów w formularzu nie zmienia właściciela ani nie pozwala odczytać danych drugiego użytkownika.

## Odbiór wdrożenia

Odbiór należy wykonywać na stabilnym Production po nowym deployu danego commitu i zapisać datę, wynik, czas oraz SHA:

| Scenariusz | Dowód do zapisania |
| --- | --- |
| 100 produktów i szczegół | Liczba wyników, działający filtr/sortowanie, cena w złotych, poprawne i nieistniejące ID |
| GitHub OAuth | Callback na stabilny HTTPS, sesja po odświeżeniu, wylogowanie i brak uprawnień dawnej sesji |
| Trwałość koszyka | Dodanie, ilość, usunięcie, ponowne logowanie i ponowne wdrożenie zachowują dane |
| Izolacja | Konto A nie odczytuje ani nie zmienia pozycji B mimo podmiany identyfikatora |
| Walidacja | Np. ilość `0`, `100`, ułamek i brak sesji są odrzucane; cena pochodzi z serwera |
| Nowy użytkownik | Pierwsze logowanie: pusty koszyk i suma `0` |
| Nieznany URL i historia | Własny not-found z linkami powrotu; `/order-history` działa lub pokazuje zgodny placeholder |

Dla nowego wdrożenia wykonaj drobną zmianę tekstową, opublikuj nowy SHA i sprawdź katalog, logowanie i koszyk. Seed ponownie jest uruchamiany kontrolowaną czynnością i nie może tworzyć duplikatów ani usuwać danych użytkowników.

## Diagnostyka i rollback

- Budowanie: zakładka Deployments w Vercel, wskazany commit i pełny log `npm ci` / `prisma generate` / build.
- Runtime: logi funkcji Vercel filtruj po czasie i ścieżce; nie zapisuj `DATABASE_URL`, cookies, tokenów OAuth ani SQL z parametrami.
- Baza: monitoruj liczbę połączeń, limit planu i użycie puli dostawcy. Błąd „too many connections” wymaga mniejszego/odpowiednio spulowanej puli lub regionalnego bliskiego endpointu, a nie wyłączenia TLS.
- Naprawa po błędzie: zatrzymaj publikację, odtwórz objaw, ustal zmienną/bazę/callback, zmień dokładną konfigurację i wykonaj nowy deploy tego samego lub naprawionego commitu. Nie resetuj wspólnej bazy.
- Rollback: w Vercel wycofaj poprzedni działający deploy albo opublikuj ponownie poprzedni SHA main. Rollback aplikacji nie cofa migracji, danych ani konfiguracji OAuth. Kod musi być zgodny z bieżącym schematem; przed decyzją sprawdź migracje i wykonaj kopię.

## Rozszerzenie: automatyczna CI

Workflow `CI` uruchamia powtarzalne lint/test/build na Node.js 24 z osobną bazą PostgreSQL 17. Testy integracyjne używają nazwy `_test` i nigdy nie powinny być ustawione na `DATABASE_URL` produkcyjnego. Rozszerzenie nie zastępuje kontroli Production; Vercel należy skonfigurować tak, aby publikować tylko pozytywne sprawdzenia i zapisać wynikowy SHA.
