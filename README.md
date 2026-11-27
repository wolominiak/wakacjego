# wakacjeGO (wakacjego.pl)

Serwis tylko z ofertami last minute. Next.js (SSG) na Vercelu, deeplinki do wakacje.pl przez TravelLead.

## Uruchomienie

```
npm install
npm run dev
```

## Zmienne środowiskowe (Vercel)

- `NEXT_PUBLIC_DEEPLINK_TEMPLATE` - szablon deeplinka TravelLead, `{url}` zostaje zastąpione zakodowanym adresem wakacje.pl. Bez tej zmiennej linki idą bez afiliacji.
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
