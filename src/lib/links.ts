export type Filter = {
  /** slug kraju lub regionu na wakacje.pl */
  place?: string;
  /** token lotniska, np. "z-katowic" */
  airport?: string;
  allInclusive?: boolean;
  /** np. "6-8-dni" */
  length?: string;
  /** dodatkowe tokeny, np. "sylwester" */
  extra?: string[];
};

const BASE = "https://www.wakacje.pl/lastminute/";

/** Adres listy last minute na wakacje.pl z filtrami w formacie ?token1,token2 */
export function wakacjeUrl(f: Filter = {}): string {
  const tokens = [
    f.airport,
    f.allInclusive ? "all-inclusive" : undefined,
    f.length,
    ...(f.extra ?? []),
  ].filter(Boolean) as string[];
  const path = f.place ? `${f.place}/` : "";
  return `${BASE}${path}${tokens.length ? `?${tokens.join(",")}` : ""}`;
}

/** Owija adres w deeplink TravelLead według szablonu z NEXT_PUBLIC_DEEPLINK_TEMPLATE ({url}). */
export function affiliate(url: string): string {
  const tpl = process.env.NEXT_PUBLIC_DEEPLINK_TEMPLATE;
  if (!tpl || !tpl.includes("{url}")) return url;
  return tpl.replace("{url}", encodeURIComponent(url));
}

export function offerLink(f: Filter = {}): string {
  return affiliate(wakacjeUrl(f));
}
