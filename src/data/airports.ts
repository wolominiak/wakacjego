export type Airport = {
  /** slug w URL wakacjego.pl i token filtra na wakacje.pl, np. "z-katowic" */
  slug: string;
  name: string;
  /** "z Katowic" */
  from: string;
  /** "w Katowicach" */
  inCity: string;
  code: string;
  /** czy strony kraj x lotnisko mają być indeksowane */
  top: boolean;
  /** czy token został sprawdzony na wakacje.pl */
  verified: boolean;
  note: string;
};

export const airports: Airport[] = [
  {
    slug: "z-warszawy",
    name: "Warszawa",
    from: "z Warszawy",
    inCity: "w Warszawie",
    code: "WAW",
    top: true,
    verified: true,
    note: "Najwięcej połączeń czarterowych w kraju, także do kierunków egzotycznych.",
  },
  {
    slug: "z-katowic",
    name: "Katowice",
    from: "z Katowic",
    inCity: "w Katowicach",
    code: "KTW",
    top: true,
    verified: true,
    note: "Największe lotnisko czarterowe w Polsce, z ogromnym wyborem wylotów wakacyjnych przez cały rok.",
  },
  {
    slug: "z-krakowa",
    name: "Kraków",
    from: "z Krakowa",
    inCity: "w Krakowie",
    code: "KRK",
    top: true,
    verified: false,
    note: "Wygodny start dla mieszkańców Małopolski, z czarterami do najpopularniejszych kurortów.",
  },
  {
    slug: "z-gdanska",
    name: "Gdańsk",
    from: "z Gdańska",
    inCity: "w Gdańsku",
    code: "GDN",
    top: true,
    verified: false,
    note: "Główne lotnisko północnej Polski, z czarterami do najpopularniejszych kurortów.",
  },
  {
    slug: "z-wroclawia",
    name: "Wrocław",
    from: "z Wrocławia",
    inCity: "we Wrocławiu",
    code: "WRO",
    top: true,
    verified: false,
    note: "Duży wybór czarterów dla Dolnego Śląska i Opolszczyzny.",
  },
  {
    slug: "z-poznania",
    name: "Poznań",
    from: "z Poznania",
    inCity: "w Poznaniu",
    code: "POZ",
    top: true,
    verified: false,
    note: "Popularne lotnisko czarterowe dla Wielkopolski.",
  },
  {
    slug: "z-rzeszowa",
    name: "Rzeszów",
    from: "z Rzeszowa",
    inCity: "w Rzeszowie",
    code: "RZE",
    top: false,
    verified: false,
    note: "Wygodny start dla południowo-wschodniej Polski.",
  },
  {
    slug: "z-lodzi",
    name: "Łódź",
    from: "z Łodzi",
    inCity: "w Łodzi",
    code: "LCJ",
    top: false,
    verified: false,
    note: "Mniejsze lotnisko z sezonowymi czarterami, bez tłoku przy odprawie.",
  },
  {
    slug: "z-lublina",
    name: "Lublin",
    from: "z Lublina",
    inCity: "w Lublinie",
    code: "LUZ",
    top: false,
    verified: false,
    note: "Sezonowe czartery dla wschodniej Polski.",
  },
  {
    slug: "z-szczecina",
    name: "Szczecin",
    from: "ze Szczecina",
    inCity: "w Szczecinie",
    code: "SZZ",
    top: false,
    verified: false,
    note: "Sezonowe czartery dla Pomorza Zachodniego.",
  },
  {
    slug: "z-bydgoszczy",
    name: "Bydgoszcz",
    from: "z Bydgoszczy",
    inCity: "w Bydgoszczy",
    code: "BZG",
    top: false,
    verified: false,
    note: "Sezonowe czartery dla Kujaw i Pomorza.",
  },
  {
    slug: "z-zielonej-gory",
    name: "Zielona Góra",
    from: "z Zielonej Góry",
    inCity: "w Zielonej Górze",
    code: "IEG",
    top: false,
    verified: true,
    note: "Małe lotnisko z wybranymi czarterami w sezonie.",
  },
  {
    slug: "z-berlina",
    name: "Berlin",
    from: "z Berlina",
    inCity: "w Berlinie",
    code: "BER",
    top: false,
    verified: true,
    note: "Dobra opcja dla zachodniej Polski, polskie biura podróży mają stąd sporo wylotów.",
  },
];

export const airportBySlug = new Map(airports.map((a) => [a.slug, a]));
