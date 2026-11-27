"use client";

import { useState } from "react";
import { offerLink } from "@/lib/links";

type Opt = { slug: string; name: string };

export function Finder({ airports, countries }: { airports: Opt[]; countries: Opt[] }) {
  const [airport, setAirport] = useState("");
  const [place, setPlace] = useState("");
  const [ai, setAi] = useState(false);
  const [week, setWeek] = useState(false);

  const href = offerLink({
    place: place || undefined,
    airport: airport || undefined,
    allInclusive: ai,
    length: week ? "6-8-dni" : undefined,
  });

  return (
    <form className="finder" onSubmit={(e) => e.preventDefault()}>
      <label>
        <span>Skąd</span>
        <select value={airport} onChange={(e) => setAirport(e.target.value)}>
          <option value="">Dowolne lotnisko</option>
          {airports.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Dokąd</span>
        <select value={place} onChange={(e) => setPlace(e.target.value)}>
          <option value="">Gdziekolwiek</option>
          {countries.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <div className="checks">
        <label className="check">
          <input type="checkbox" checked={ai} onChange={(e) => setAi(e.target.checked)} />
          All inclusive
        </label>
        <label className="check">
          <input type="checkbox" checked={week} onChange={(e) => setWeek(e.target.checked)} />
          Na tydzień
        </label>
      </div>
      <a className="btn btn-primary btn-lg" href={href} target="_blank" rel="sponsored nofollow noopener">
        Pokaż oferty
      </a>
    </form>
  );
}
