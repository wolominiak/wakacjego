# wakacjeGO (wakacjego.pl)

Serwis tylko z ofertami last minute. Next.js (SSG) na Vercelu. Listy ofert z API widgetu TravelLead (widget.wakacje.pl), pobierane w przeglądarce, tak jak na lecimynawakacje.pl.

## Uruchomienie

```
npm install
npm run dev
```

## Zmienne środowiskowe (Vercel)

- `NEXT_PUBLIC_SITE_URL` - domyślnie https://wakacjego.pl

## Struktura URL

```
/egipt/                          -> wakacje.pl/lastminute/egipt/
/egipt/hurghada/                 -> /lastminute/hurghada/
/z-katowic/                      -> /lastminute/?z-katowic
/egipt/z-katowic/                -> /lastminute/egipt/?z-katowic
/egipt/all-inclusive/            -> /lastminute/egipt/?all-inclusive
/egipt/z-katowic/all-inclusive/  -> /lastminute/egipt/?z-katowic,all-inclusive
/egipt/na-tydzien/               -> /lastminute/egipt/?6-8-dni
/all-inclusive/ /na-tydzien/ /z-dziecmi/ /sylwester/
```

Dane: `src/data/countries.ts`, `src/data/airports.ts`. Pole `verified: false` oznacza slug/token niesprawdzony na wakacje.pl.

Indeksowanie: kraje, lotniska, specjalne, all inclusive, kraj x główne lotnisko (kraje `popular`), regiony `verified`. Reszta ma `noindex, follow` i nie trafia do sitemapy.

## Linki partnerskie

Parametry TravelLead w `src/data/affiliate.json` (a_aid 1874, kampania tymczasowo `1874-lecimynawakacje.pl`, po dodaniu domeny w TravelLead zmienić na `1874-wakacjego.pl`).
Pojedyncze oferty idą przez `/go/oferta/?u=...`, które dokleja parametry i przekierowuje na wakacje.pl.
ID krajów w API (`apiId` w `src/data/countries.ts`) są te same co w lecimynawakacje.pl.
