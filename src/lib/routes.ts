import { airports, airportBySlug, type Airport } from "@/data/airports";
import { countries, countryBySlug, type Country, type Region } from "@/data/countries";
import type { Filter } from "./links";

export type Special = {
  slug: string;
  name: string;
  h1: string;
  intro: string;
  filter: Filter;
};

export const specials: Special[] = [
  {
    slug: "all-inclusive",
    name: "All inclusive",
    h1: "Last minute all inclusive",
    intro:
      "Wszystko w cenie: jedzenie, napoje i przekąski przez cały dzień. Last minute all inclusive to najprostszy sposób na wakacje bez liczenia wydatków na miejscu.",
    filter: { allInclusive: true },
  },
  {
    slug: "na-tydzien",
    name: "Na tydzień",
    h1: "Last minute na tydzień",
    intro:
      "Najpopularniejsza długość wyjazdu: 6-8 nocy. Wystarczy, żeby odpocząć, a urlop nie znika w całości.",
    filter: { length: "6-8-dni" },
  },
  {
    slug: "z-dziecmi",
    name: "Z dziećmi",
    h1: "Last minute z dziećmi",
    intro:
      "Hotele z basenami, brodzikami, animacjami i miniklubem. Oferty last minute dla rodzin, które chcą wyjechać szybko i bez stresu.",
    filter: { extra: ["dla-dzieci"] },
  },
  {
    slug: "sylwester",
    name: "Sylwester",
    h1: "Last minute na Sylwestra",
    intro:
      "Nowy Rok w ciepłym miejscu zamiast w zimowej kurtce. Ostatnie wolne miejsca na wyjazdy sylwestrowe.",
    filter: { extra: ["sylwester"] },
  },
];

const specialBySlug = new Map(specials.map((s) => [s.slug, s]));

export type Crumb = { label: string; href: string };

export type PageSpec = {
  path: string[];
  href: string;
  title: string;
  h1: string;
  description: string;
  filter: Filter;
  indexable: boolean;
  crumbs: Crumb[];
  country?: Country;
  region?: Region;
  airport?: Airport;
  allInclusive: boolean;
  special?: Special;
};

const href = (path: string[]) => `/${path.join("/")}/`;
const AI = "all-inclusive";

function crumbsFor(path: string[], labels: string[]): Crumb[] {
  const out: Crumb[] = [{ label: "Last minute", href: "/" }];
  path.forEach((_, i) => out.push({ label: labels[i], href: href(path.slice(0, i + 1)) }));
  return out;
}

function build(
  path: string[],
  parts: { country?: Country; region?: Region; airport?: Airport; allInclusive?: boolean; special?: Special },
  indexable: boolean,
): PageSpec {
  const { country, region, airport, special } = parts;
  const allInclusive = !!parts.allInclusive;

  const place = region?.name ?? country?.name;
  const segments = ["Last minute"];
  if (place) segments.push(place);
  if (airport) segments.push(airport.from);
  let h1 = special && !country && !airport ? special.h1 : segments.join(" ");
  if (allInclusive && !special) h1 += " all inclusive";
  if (special && (country || airport)) h1 += ` ${special.name.toLowerCase()}`;

  const where = region ? region.inRegion : country ? country.inCountry : "";
  const fromTxt = airport ? ` z wylotem ${airport.from}` : "";
  const aiTxt = allInclusive ? " all inclusive" : "";
  const description = place
    ? `Oferty last minute ${where}${fromTxt}${aiTxt}. Ostatnie wolne miejsca w hotelach, wylot w najbliższych dniach. Sprawdź aktualne ceny i leć.`
    : airport
      ? `Wszystkie oferty last minute ${airport.from}${aiTxt}. Egipt, Turcja, Grecja, egzotyka i więcej. Spakuj się i leć w najbliższych dniach.`
      : `${special?.intro ?? ""}`.slice(0, 160);

  const labels = path.map((seg) => {
    if (seg === AI) return "All inclusive";
    return (
      countryBySlug.get(seg)?.name ??
      airportBySlug.get(seg)?.from ??
      region?.name ??
      specialBySlug.get(seg)?.name ??
      seg
    );
  });
  // nazwa regionu dla segmentu regionu
  if (region) labels[path.indexOf(region.slug)] = region.name;

  return {
    path,
    href: href(path),
    title: `${h1} - tanie oferty | wakacjeGO`,
    h1,
    description,
    filter: {
      place: region?.slug ?? country?.slug,
      airport: airport?.slug,
      allInclusive,
      ...(special?.filter ?? {}),
    },
    indexable,
    crumbs: crumbsFor(path, labels),
    country,
    region,
    airport,
    allInclusive,
    special,
  };
}

export function resolve(path: string[]): PageSpec | null {
  const [a, b, c, ...rest] = path;
  if (rest.length) return null;

  if (path.length === 1) {
    const country = countryBySlug.get(a);
    if (country) return build(path, { country }, true);
    const airport = airportBySlug.get(a);
    if (airport) return build(path, { airport }, true);
    const special = specialBySlug.get(a);
    if (special) return build(path, { special, allInclusive: special.slug === AI }, true);
    return null;
  }

  const country = countryBySlug.get(a);
  const airportFirst = airportBySlug.get(a);

  if (path.length === 2) {
    if (country) {
      const airport = airportBySlug.get(b);
      if (airport) return build(path, { country, airport }, country.popular && airport.top);
      const region = country.regions?.find((r) => r.slug === b);
      if (region) return build(path, { country, region }, region.verified);
      if (b === AI) return build(path, { country, allInclusive: true }, true);
      if (b === "na-tydzien") {
        return build(path, { country, special: specialBySlug.get("na-tydzien") }, country.popular);
      }
      return null;
    }
    if (airportFirst && b === AI) {
      return build(path, { airport: airportFirst, allInclusive: true }, airportFirst.top);
    }
    return null;
  }

  if (path.length === 3 && country && c === AI) {
    const airport = airportBySlug.get(b);
    if (airport) {
      return build(path, { country, airport, allInclusive: true }, country.popular && airport.top && !country.exotic);
    }
    const region = country.regions?.find((r) => r.slug === b);
    if (region) return build(path, { country, region, allInclusive: true }, region.verified);
  }
  return null;
}

export function allPaths(): string[][] {
  const out: string[][] = [];
  for (const s of specials) out.push([s.slug]);
  for (const ap of airports) {
    out.push([ap.slug]);
    out.push([ap.slug, AI]);
  }
  for (const c of countries) {
    out.push([c.slug], [c.slug, AI], [c.slug, "na-tydzien"]);
    for (const r of c.regions ?? []) out.push([c.slug, r.slug], [c.slug, r.slug, AI]);
    for (const ap of airports) out.push([c.slug, ap.slug], [c.slug, ap.slug, AI]);
  }
  return out;
}
