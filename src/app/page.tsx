import Link from "next/link";
import { airports } from "@/data/airports";
import { countries } from "@/data/countries";
import { specials } from "@/lib/routes";
import { OfferBrowser } from "@/components/OfferBrowser";
import { offerLink } from "@/lib/links";
import { LinkGrid } from "@/components/LinkGrid";

export const revalidate = 86400;

const MONTHS = [
  "styczniu", "lutym", "marcu", "kwietniu", "maju", "czerwcu",
  "lipcu", "sierpniu", "wrześniu", "październiku", "listopadzie", "grudniu",
];

export default function Home() {
  const m = new Date().getMonth() + 1;
  const now = countries.filter((c) => c.bestMonths.includes(m) && c.bestMonths.length < 12).slice(0, 8);
  const yearRound = countries.filter((c) => c.bestMonths.length === 12);
  const hot = [...yearRound, ...now].slice(0, 8);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="kicker">Tylko last minute</p>
            <h1 className="hero-title">
              Spakuj się
              <br />i <em>leć</em>.
            </h1>
            <p className="lead">
              Ostatnie wolne miejsca w hotelach i samolotach, wylot w najbliższych dniach. Wybierz lotnisko, kierunek
              i sprawdź, co da się złapać teraz.
            </p>
          </div>
          <div className="hero-side">
            <a href="#oferty" className="btn btn-primary btn-lg">Pokaż oferty last minute</a>
            <div className="hero-stats">
              <div><b>{countries.length}</b><span>kierunków</span></div>
              <div><b>{airports.length}</b><span>lotnisk</span></div>
              <div><b>24/7</b><span>aktualne ceny</span></div>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap content">
        <section className="block">
          <h2>Oferty last minute</h2>
          <OfferBrowser
            pool={countries.filter((c) => c.apiId).map((c) => ({ id: c.apiId!, name: c.name }))}
            cmp="home"
            allLink={offerLink({}, "brak-ofert")}
          />
        </section>

        <section className="block">
          <h2>Gdzie lecieć w {MONTHS[m - 1]}</h2>
          <ul className="cards">
            {hot.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}/`} className="card">
                  <span className="card-tag">{c.exotic ? "Egzotyka" : "Blisko"}</span>
                  <span className="card-title">{c.name}</span>
                  <span className="card-meta">Lot {c.flight}</span>
                  <span className="card-text">{c.intro}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <LinkGrid
          id="lotniska"
          title="Last minute z Twojego lotniska"
          items={airports.map((a) => ({ href: `/${a.slug}/`, label: a.from, sub: a.code }))}
        />

        <section className="block">
          <h2>Szybkie skróty</h2>
          <div className="chips">
            {specials.map((s) => (
              <Link key={s.slug} href={`/${s.slug}/`} className="chip">
                {s.name}
              </Link>
            ))}
            <Link href="/egipt/z-katowic/all-inclusive/" className="chip">Egipt z Katowic all inclusive</Link>
            <Link href="/turcja/z-warszawy/" className="chip">Turcja z Warszawy</Link>
            <Link href="/zanzibar/" className="chip">Zanzibar</Link>
          </div>
        </section>

        <LinkGrid
          title="Wszystkie kierunki last minute"
          items={countries.map((c) => ({ href: `/${c.slug}/`, label: c.name, sub: c.flight }))}
        />

        <section className="block how">
          <h2>Jak działa last minute</h2>
          <ol>
            <li>
              <strong>Biura sprzedają ostatnie miejsca.</strong> Na kilka dni lub tygodni przed wylotem touroperatorzy
              obniżają ceny niesprzedanych wycieczek.
            </li>
            <li>
              <strong>Wybierasz lotnisko i kierunek.</strong> Im bardziej elastyczny termin i hotel, tym większa szansa
              na okazję.
            </li>
            <li>
              <strong>Rezerwujesz i lecisz.</strong> Rezerwacja odbywa się u partnera, z tą samą ochroną co zwykła
              wycieczka z biura podróży.
            </li>
          </ol>
        </section>
      </div>
    </>
  );
}
