"use client";

import { useEffect, useMemo, useState } from "react";
import { singleOfferLink } from "@/lib/links";

// Oferty last minute z API widgetu TravelLead (wakacje.pl), pobierane w przeglądarce.
// Te same dane i mechanizm co na lecimynawakacje.pl.

const API = "https://widget.wakacje.pl/v2/api/widgets/offers";
const IMG = "https://i.wakacje.pl";

type Offer = {
  id: number;
  name: string;
  price: string;
  priceOld: string;
  duration: number;
  departureDate: string;
  returnDate: string;
  category: number;
  departure: { label: string; urlName: string; value: number };
  service: { label: string; urlName: string; value: number };
  transport?: { label: string; value: number };
  placeName: string[];
  photo: string;
  tourOperatorName: string;
  ratingValue: number;
  ratingRecommends: number;
  url: string;
};

export type PoolCountry = { id: number; name: string };

export type BrowserProps = {
  /** kraje doczytywane do puli (strony ogólne i lotniskowe) */
  pool: PoolCountry[];
  /** stały kraj (ID API) */
  countryId?: number;
  /** stały region, porównywany z nazwą miejsca w ofercie */
  regionName?: string;
  /** stałe lotnisko, porównywane z nazwą lotniska w ofercie */
  airportName?: string;
  allInclusive?: boolean;
  week?: boolean;
  sylwester?: boolean;
  /** znacznik kampanii w linkach */
  cmp: string;
  /** link do wszystkich ofert na wakacje.pl */
  allLink: string;
};

const WHEN = [
  { v: 0, label: "Dowolnie" },
  { v: 3, label: "do 3 dni" },
  { v: 7, label: "do tygodnia" },
  { v: 14, label: "do 2 tygodni" },
];
const SERVICE = [
  { v: 0, label: "Dowolne" },
  { v: 1, label: "All inclusive" },
  { v: 2, label: "HB" },
  { v: 3, label: "Śniadania" },
];
const LENGTH = [
  { v: "", label: "Dowolna" },
  { v: "s", label: "do 5 dni" },
  { v: "w", label: "tydzień (6-8 dni)" },
  { v: "l", label: "9+ dni" },
];
const BUDGETS = [1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 8000, 10000];
const SORTS = [
  { v: "price", label: "Najtańsze" },
  { v: "soon", label: "Najszybszy wylot" },
  { v: "rating", label: "Najlepiej oceniane" },
  { v: "stars", label: "Najwyższy standard" },
];

const num = (p: string) => Number(String(p).replace(/\s/g, "")) || 0;
const fmt = (n: number) => n.toLocaleString("pl-PL");
const DAY = 86400000;
const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const daysTo = (iso: string) => Math.round((new Date(iso + "T00:00:00").getTime() - today()) / DAY);
const fmtDate = (d: string) => d.slice(8, 10) + "." + d.slice(5, 7);
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ł/g, "l")
    .trim();
const ofert = (n: number) =>
  n === 1 ? "oferta" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "oferty" : "ofert";
const lenOk = (d: number, l: string) => (l === "s" ? d <= 5 : l === "w" ? d >= 6 && d <= 8 : d >= 9);
const isNewYear = (o: Offer) => {
  const y = Number(o.departureDate.slice(0, 4));
  const nye = `${o.departureDate.slice(5, 7) === "01" ? y - 1 : y}-12-31`;
  return o.departureDate <= nye && o.returnDate > nye;
};

async function load(terms: Record<string, unknown>, ai: boolean): Promise<Offer[]> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(API, {
      method: "POST",
      signal: ctl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        terms: {
          regions: [],
          cities: [],
          countries: [],
          searchType: "lastminute",
          ...(ai ? { service: [1] } : {}),
          ...terms,
        },
      }),
    });
    const j = await r.json();
    return Array.isArray(j.data) ? j.data : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export function OfferBrowser(props: BrowserProps) {
  const { pool: poolCountries, countryId, regionName, airportName, allInclusive, week, sylwester, cmp, allLink } = props;
  const [pool, setPool] = useState<Offer[] | null>(null);
  const [done, setDone] = useState(false);
  const [country, setCountry] = useState("");
  const [when, setWhen] = useState(0);
  const [service, setService] = useState(0);
  const [length, setLength] = useState(week ? "w" : "");
  const [budget, setBudget] = useState(0);
  const [airport, setAirport] = useState("");
  const [sort, setSort] = useState("price");
  const [shown, setShown] = useState(12);

  const fixedAirport = airportName ? norm(airportName) : "";
  const fixedRegion = regionName ? norm(regionName) : "";

  useEffect(() => {
    let cancel = false;
    const seen = new Set<number>();
    const all: Offer[] = [];
    const add = (list: Offer[]) => {
      if (cancel) return;
      for (const o of list) {
        if (seen.has(o.id) || daysTo(o.departureDate) < 0) continue;
        if (o.placeName?.[0] === "Polska" || (o.transport && o.transport.value !== 1)) continue;
        if (fixedAirport && !norm(o.departure?.label || "").startsWith(fixedAirport)) continue;
        if (fixedRegion && !o.placeName?.slice(1).some((p) => norm(p).startsWith(fixedRegion))) continue;
        if (sylwester && !isNewYear(o)) continue;
        seen.add(o.id);
        all.push(o);
      }
      setPool([...all]);
    };
    (async () => {
      if (countryId) {
        add(await load({ limit: 100, countries: [countryId] }, !!allInclusive));
      } else {
        add(await load({ limit: 100 }, !!allInclusive));
        const queue = [...poolCountries];
        const worker = async () => {
          while (queue.length && !cancel) {
            const c = queue.shift()!;
            add(await load({ limit: 30, countries: [c.id] }, !!allInclusive));
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
      }
      if (!cancel) setDone(true);
    })();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pass = (o: Offer, skip?: string) =>
    (skip === "country" || !country || o.placeName[0] === country) &&
    (skip === "when" || !when || daysTo(o.departureDate) <= when) &&
    (skip === "service" || !service || o.service?.value === service) &&
    (skip === "length" || !length || lenOk(o.duration, length)) &&
    (skip === "budget" || !budget || num(o.price) <= budget) &&
    (skip === "airport" || !airport || o.departure?.urlName === airport);

  const deps = [pool, country, when, service, length, budget, airport];

  const countryCounts = useMemo(() => {
    const m = new Map<string, number>();
    (pool || []).filter((o) => pass(o, "country")).forEach((o) => m.set(o.placeName[0], (m.get(o.placeName[0]) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const airports = useMemo(() => {
    const m = new Map<string, { label: string; n: number }>();
    (pool || [])
      .filter((o) => pass(o, "airport"))
      .forEach((o) => {
        const a = o.departure;
        if (a?.urlName) m.set(a.urlName, { label: a.label, n: (m.get(a.urlName)?.n || 0) + 1 });
      });
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const list = useMemo(() => {
    const l = (pool || []).filter((o) => pass(o));
    const by: Record<string, (a: Offer, b: Offer) => number> = {
      price: (a, b) => num(a.price) - num(b.price),
      soon: (a, b) => a.departureDate.localeCompare(b.departureDate) || num(a.price) - num(b.price),
      rating: (a, b) => (b.ratingValue || 0) - (a.ratingValue || 0),
      stars: (a, b) => (b.category || 0) - (a.category || 0) || num(a.price) - num(b.price),
    };
    return l.sort(by[sort]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, sort]);

  useEffect(() => setShown(12), [country, when, service, length, budget, airport, sort]);

  const reset = () => {
    setCountry("");
    setWhen(0);
    setService(0);
    setLength("");
    setBudget(0);
    setAirport("");
  };
  const active = !!(country || when || service || length || budget || airport);

  return (
    <div className="lm" id="oferty">
      <div className="lm-form">
        <label>
          <span>Wylot</span>
          <select value={when} onChange={(e) => setWhen(Number(e.target.value))}>
            {WHEN.map((w) => (
              <option key={w.v} value={w.v}>
                {w.label}
              </option>
            ))}
          </select>
        </label>
        {!countryId && (
          <label>
            <span>Kierunek</span>
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="">Wszystkie kraje</option>
              {countryCounts.map(([c, n]) => (
                <option key={c} value={c}>
                  {c} ({n})
                </option>
              ))}
            </select>
          </label>
        )}
        {!allInclusive && (
          <label>
            <span>Wyżywienie</span>
            <select value={service} onChange={(e) => setService(Number(e.target.value))}>
              {SERVICE.map((x) => (
                <option key={x.v} value={x.v}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          <span>Długość</span>
          <select value={length} onChange={(e) => setLength(e.target.value)}>
            {LENGTH.map((x) => (
              <option key={x.v} value={x.v}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Budżet na osobę</span>
          <select value={budget} onChange={(e) => setBudget(Number(e.target.value))}>
            <option value={0}>Bez limitu</option>
            {BUDGETS.map((v) => (
              <option key={v} value={v}>
                do {fmt(v)} zł
              </option>
            ))}
          </select>
        </label>
        {!airportName && (
          <label>
            <span>Wylot z</span>
            <select value={airport} onChange={(e) => setAirport(e.target.value)}>
              <option value="">Każde lotnisko</option>
              {airports.map(([k, a]) => (
                <option key={k} value={k}>
                  {a.label} ({a.n})
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          <span>Sortuj</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((x) => (
              <option key={x.v} value={x.v}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {pool === null && <div className="ob-empty">Szukamy ofert last minute w kilkudziesięciu biurach podróży...</div>}
      {pool !== null && (
        <div className="lm-bar">
          <span>
            <b>{list.length}</b> {ofert(list.length)} last minute
            {country ? ` - ${country}` : ""}
            {!done && <small className="lm-loading"> wczytujemy kolejne biura...</small>}
          </span>
          {active && (
            <button type="button" className="lm-reset" onClick={reset}>
              Wyczyść filtry
            </button>
          )}
        </div>
      )}
      {pool !== null && done && list.length === 0 && (
        <div className="ob-empty">
          Brak ofert dla wybranych filtrów.{" "}
          {active && (
            <>
              <button type="button" className="lm-reset" onClick={reset}>
                Wyczyść filtry
              </button>{" "}
              albo{" "}
            </>
          )}
          <a href={allLink} target="_blank" rel="sponsored nofollow noopener">
            zobacz wszystkie oferty na wakacje.pl
          </a>
          .
        </div>
      )}

      {list.length > 0 && (
        <>
          <ul className="ob-list">
            {list.slice(0, shown).map((o) => {
              const price = num(o.price);
              const old = num(o.priceOld);
              const d = daysTo(o.departureDate);
              return (
                <li key={o.id}>
                  <a className="ob-card" href={singleOfferLink(o.url, cmp)} target="_blank" rel="sponsored nofollow noopener">
                    <div className="ob-img">
                      {o.photo && <img src={IMG + o.photo} alt={o.name} loading="lazy" />}
                      <span className={"ob-promo" + (d <= 3 ? " hot" : "")}>
                        {d === 0 ? "Wylot dziś" : d === 1 ? "Wylot jutro" : `Wylot za ${d} dni`}
                      </span>
                    </div>
                    <div className="ob-body">
                      <span className="ob-place">{o.placeName.join(" / ")}</span>
                      <h3>{o.name}</h3>
                      {o.category > 0 && (
                        <span className="ob-stars" aria-label={`Standard ${o.category} gwiazdki`}>
                          {"★".repeat(Math.round(o.category))}
                        </span>
                      )}
                      <ul className="ob-meta">
                        <li>
                          {fmtDate(o.departureDate)} - {fmtDate(o.returnDate)} ({o.duration} dni)
                        </li>
                        <li>Wylot: {o.departure?.label}</li>
                        <li>{o.service?.label}</li>
                        <li>{o.tourOperatorName}</li>
                      </ul>
                    </div>
                    <div className="ob-side">
                      {o.ratingValue > 0 && (
                        <span className="ob-rating">
                          <b>{o.ratingValue.toFixed(1)}</b> {o.ratingRecommends} opinii
                        </span>
                      )}
                      {old > price && <s className="ob-old">{fmt(old)} zł</s>}
                      <span className="ob-price">{fmt(price)} zł</span>
                      <span className="ob-pp">za osobę</span>
                      <span className="btn btn-primary btn-sm">Zobacz ofertę</span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
          {shown < list.length && (
            <button type="button" className="btn btn-ghost ob-more" onClick={() => setShown((s) => s + 12)}>
              Pokaż więcej ofert
            </button>
          )}
        </>
      )}
    </div>
  );
}
