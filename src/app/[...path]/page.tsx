import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { airports } from "@/data/airports";
import { countries } from "@/data/countries";
import { allPaths, resolve, type PageSpec } from "@/lib/routes";
import { body, facts, faq, lead } from "@/lib/content";
import { OfferButton } from "@/components/OfferButton";
import { OfferBrowser } from "@/components/OfferBrowser";
import { offerLink } from "@/lib/links";
import { LinkGrid, type GridItem } from "@/components/LinkGrid";

export const dynamicParams = false;

type Props = { params: Promise<{ path: string[] }> };

export function generateStaticParams() {
  return allPaths().map((path) => ({ path }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const s = resolve(path);
  if (!s) return {};
  return {
    title: s.title,
    description: s.description,
    alternates: { canonical: s.href },
    robots: s.indexable ? undefined : { index: false, follow: true },
    openGraph: { title: s.title, description: s.description, url: s.href, locale: "pl_PL", type: "website" },
  };
}

function related(s: PageSpec): { title: string; items: GridItem[] }[] {
  const out: { title: string; items: GridItem[] }[] = [];
  const { country, region, airport } = s;
  const ai = s.allInclusive ? "all-inclusive/" : "";

  if (country && !region) {
    if (country.regions?.length) {
      out.push({
        title: `Regiony: ${country.name}`,
        items: country.regions.map((r) => ({ href: `/${country.slug}/${r.slug}/`, label: r.name })),
      });
    }
    out.push({
      title: airport ? `${country.name} last minute z innych lotnisk` : `${country.name} last minute - wybierz lotnisko`,
      items: airports
        .filter((a) => a.slug !== airport?.slug)
        .map((a) => ({ href: `/${country.slug}/${a.slug}/${ai}`, label: a.from, sub: a.code })),
    });
  }

  if (region && country) {
    out.push({
      title: `Inne regiony: ${country.name}`,
      items: (country.regions ?? [])
        .filter((r) => r.slug !== region.slug)
        .map((r) => ({ href: `/${country.slug}/${r.slug}/`, label: r.name })),
    });
  }

  if (airport) {
    out.push({
      title: country ? `Inne kierunki last minute ${airport.from}` : `Kierunki last minute ${airport.from}`,
      items: countries
        .filter((c) => c.slug !== country?.slug)
        .map((c) => ({ href: `/${c.slug}/${airport.slug}/${ai}`, label: c.name })),
    });
  }

  if (!country && !airport) {
    out.push({
      title: "Wybierz kierunek",
      items: countries.map((c) => ({
        href: s.allInclusive ? `/${c.slug}/all-inclusive/` : `/${c.slug}/`,
        label: c.name,
        sub: c.flight,
      })),
    });
  }

  const variants: GridItem[] = [];
  if (country && !s.allInclusive && !s.special) {
    const base = region ? `/${country.slug}/${region.slug}/` : airport ? `/${country.slug}/${airport.slug}/` : `/${country.slug}/`;
    variants.push({ href: `${base}all-inclusive/`, label: "All inclusive" });
  }
  if (country && s.allInclusive) {
    const base = region ? `/${country.slug}/${region.slug}/` : airport ? `/${country.slug}/${airport.slug}/` : `/${country.slug}/`;
    variants.push({ href: base, label: "Wszystkie wyżywienia" });
  }
  if (country && !region && !airport && !s.special) {
    variants.push({ href: `/${country.slug}/na-tydzien/`, label: "Na tydzień" });
  }
  if (airport && !country) {
    variants.push(
      s.allInclusive
        ? { href: `/${airport.slug}/`, label: "Wszystkie wyżywienia" }
        : { href: `/${airport.slug}/all-inclusive/`, label: "All inclusive" },
    );
  }
  if (variants.length) out.unshift({ title: "Zawęź wyszukiwanie", items: variants });

  if (country && !airport && !region) {
    out.push({
      title: "Inne kierunki last minute",
      items: countries.filter((c) => c.slug !== country.slug).map((c) => ({ href: `/${c.slug}/`, label: c.name })),
    });
  }
  return out;
}

export default async function Page({ params }: Props) {
  const { path } = await params;
  const s = resolve(path);
  if (!s) notFound();

  const f = facts(s);
  const hasList = !s.country || !!s.country.apiId;
  const pool = countries.filter((c) => c.apiId).map((c) => ({ id: c.apiId!, name: c.name }));
  const q = faq(s);
  const ctaPlace = s.region?.inRegion ?? s.country?.inCountry;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: s.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: c.href })),
      },
      {
        "@type": "FAQPage",
        mainEntity: q.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero hero-sub">
        <div className="wrap">
          <nav className="crumbs" aria-label="Okruszki">
            {s.crumbs.map((c, i) => (
              <span key={c.href}>
                {i < s.crumbs.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
              </span>
            ))}
          </nav>
          <h1>{s.h1}</h1>
          <p className="lead">{lead(s)}</p>
          <div className="cta-row">
            {hasList ? (
              <a href="#oferty" className="btn btn-primary">Zobacz oferty last minute</a>
            ) : (
              <OfferButton filter={s.filter}>Zobacz oferty last minute</OfferButton>
            )}
            <span className="cta-note">Aktualne ceny i wolne miejsca, oferty kilkudziesięciu biur podróży</span>
          </div>
        </div>
      </section>

      <div className="wrap content">
        {f.length > 0 && (
          <section className="facts">
            {f.map((x) => (
              <div key={x.label} className="fact">
                <span className="fact-label">{x.label}</span>
                <span className="fact-value">{x.value}</span>
              </div>
            ))}
          </section>
        )}

        {hasList && (
          <section className="block">
            <h2>Aktualne oferty {s.h1.replace("Last minute", "last minute")}</h2>
            <OfferBrowser
              pool={pool}
              countryId={s.country?.apiId}
              regionName={s.region?.name}
              airportName={s.airport?.name}
              allInclusive={s.allInclusive}
              week={s.special?.slug === "na-tydzien"}
              sylwester={s.special?.slug === "sylwester"}
              cmp={s.path.join("-").slice(0, 40)}
              allLink={offerLink(s.filter, "brak-ofert")}
            />
          </section>
        )}

        <section className="block prose">
          <h2>Jak złapać dobre last minute{ctaPlace ? ` ${ctaPlace}` : ""}</h2>
          {body(s).map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </section>

        <section className="band">
          <div>
            <strong>Wolne miejsca znikają szybko.</strong>
            <span> Sprawdź, co jest dostępne teraz.</span>
          </div>
          <OfferButton filter={s.filter}>Wszystkie oferty na Wakacje.pl</OfferButton>
        </section>

        {related(s).map((r) => (
          <LinkGrid key={r.title} title={r.title} items={r.items} />
        ))}

        <section className="block">
          <h2>Najczęstsze pytania</h2>
          <div className="faq">
            {q.map((x) => (
              <details key={x.q}>
                <summary>{x.q}</summary>
                <p>{x.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
