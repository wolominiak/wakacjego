import type { PageSpec } from "./routes";

export type Fact = { label: string; value: string };
export type Faq = { q: string; a: string };

export function lead(s: PageSpec): string {
  const { country, region, airport, special } = s;
  if (country) {
    let t = country.intro;
    if (region) t = `${region.name} to jeden z najpopularniejszych kierunków last minute ${country.inCountry}. ${country.intro}`;
    if (airport) t += ` Wylot ${airport.from} oszczędza dojazd na inne lotnisko.`;
    return t;
  }
  if (airport) {
    return `Wszystkie oferty last minute z wylotem ${airport.from} w jednym miejscu. ${airport.note}`;
  }
  return special?.intro ?? "";
}

export function facts(s: PageSpec): Fact[] {
  const out: Fact[] = [];
  if (s.country) {
    out.push({ label: "Czas lotu", value: s.country.flight });
    out.push({ label: "Waluta", value: s.country.currency });
    out.push({ label: "Kiedy jechać", value: s.country.season });
  }
  if (s.airport) {
    out.push({ label: "Lotnisko", value: `${s.airport.name} (${s.airport.code})` });
  }
  if (s.allInclusive) {
    out.push({ label: "Wyżywienie", value: "All inclusive: posiłki, napoje i przekąski w cenie" });
  }
  return out;
}

export function body(s: PageSpec): string[] {
  const { country, region, airport, allInclusive } = s;
  const where = region?.inRegion ?? country?.inCountry;
  const p: string[] = [];

  if (where) {
    p.push(
      `Last minute ${where} to oferty z wylotem zwykle w ciągu kilku dni do kilku tygodni. Biura podróży sprzedają wtedy ostatnie wolne miejsca w samolotach i hotelach, często taniej niż w katalogu. Im bardziej jesteś elastyczny co do terminu i hotelu, tym lepszą cenę znajdziesz.`,
    );
  } else if (airport) {
    p.push(
      `Z lotniska ${airport.inCity} biura podróży latają do wielu kierunków wakacyjnych. Last minute ${airport.from} to oferty z wylotem w najbliższych dniach i tygodniach, kiedy touroperatorzy sprzedają ostatnie wolne miejsca.`,
    );
  }

  if (airport && where) {
    p.push(
      `Wylot ${airport.from} to wygoda: bez nocnego dojazdu na inne lotnisko i bez kosztów parkingu daleko od domu. Jeśli jednak termin jest ważniejszy niż lotnisko, porównaj też oferty z innych miast. Czasem różnica w cenie rekompensuje dłuższy dojazd.`,
    );
  }

  if (allInclusive) {
    p.push(
      `W ofertach all inclusive płacisz raz i nie martwisz się o rachunki w restauracjach. Sprawdź jednak w opisie hotelu, do której godziny działa bar i czy napoje importowane oraz restauracje à la carte są w cenie.`,
    );
  }

  if (country) {
    p.push(`Sezon: ${country.season} Lot z Polski trwa ${country.flight.replace("ok. ", "około ")}.`);
  }

  p.push(
    `Zanim kupisz, sprawdź aktualne wymagania wjazdowe na stronie gov.pl/podrozuj. Przy last minute zostaje mało czasu na wyrobienie paszportu czy wizy, więc to pierwsza rzecz do sprawdzenia.`,
  );
  return p;
}

export function faq(s: PageSpec): Faq[] {
  const where = s.region?.inRegion ?? s.country?.inCountry;
  const out: Faq[] = [
    {
      q: "Kiedy kupować last minute, żeby było najtaniej?",
      a: "Najwięcej przecenionych ofert pojawia się na 3-14 dni przed wylotem. Ceny zmieniają się codziennie, więc warto sprawdzać je regularnie i kupić, kiedy trafi się dobra oferta, bo wolne miejsca szybko znikają.",
    },
    {
      q: "Czy last minute jest bezpieczne?",
      a: "Tak. To te same wycieczki, co w katalogu, tylko sprzedawane w ostatniej chwili. Obowiązuje cię ta sama ochrona prawna i ubezpieczeniowa co przy zwykłej rezerwacji w biurze podróży.",
    },
  ];
  if (where) {
    out.push({
      q: `Ile trwa lot ${s.country?.to ?? ""}?`.replace("  ", " "),
      a: `Lot z Polski trwa ${s.country?.flight.replace("ok. ", "około ")}. Dokładny czas zależy od lotniska wylotu i przewoźnika.`,
    });
  }
  if (s.airport) {
    out.push({
      q: `Dokąd można polecieć last minute ${s.airport.from}?`,
      a: `${s.airport.note} Aktualną listę kierunków z wolnymi miejscami zobaczysz po kliknięciu w przycisk z ofertami.`,
    });
  }
  return out;
}
