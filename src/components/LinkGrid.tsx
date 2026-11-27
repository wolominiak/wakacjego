import Link from "next/link";

export type GridItem = { href: string; label: string; sub?: string };

export function LinkGrid({ title, items, id }: { title: string; items: GridItem[]; id?: string }) {
  if (!items.length) return null;
  return (
    <section className="block" id={id}>
      <h2>{title}</h2>
      <ul className="grid">
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className="tile">
              <span className="tile-label">{it.label}</span>
              {it.sub && <span className="tile-sub">{it.sub}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
