import aff from "@/data/affiliate.json";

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

/** Parametry TravelLead doklejane do każdego linku do wakacje.pl */
export function trackingQuery(content = "wakacjego"): string {
  return new URLSearchParams({ ...aff.wakacje, utm_content: content }).toString();
}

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

/** Link partnerski do listy ofert na wakacje.pl */
export function offerLink(f: Filter = {}, content = "lista"): string {
  const url = wakacjeUrl(f);
  return url + (url.includes("?") ? "&" : "?") + trackingQuery(content);
}

/** Zamaskowany link do konkretnej oferty (ścieżka /oferty/... z API widgetu) */
export function singleOfferLink(path: string, content = "oferta"): string {
  return `/go/oferta/?c=${encodeURIComponent(content)}&u=${encodeURIComponent(path)}`;
}
