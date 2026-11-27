import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wakacjego.pl";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Last minute - spakuj się i leć | wakacjeGO",
  description:
    "Same oferty last minute: Egipt, Turcja, Grecja, Zanzibar i więcej. Wybierz lotnisko, kierunek i leć w najbliższych dniach.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>
        <header className="top">
          <div className="wrap top-in">
            <Link href="/" className="logo" aria-label="wakacjeGO - strona główna">
              wakacje<span>GO</span>
            </Link>
            <nav className="nav">
              <Link href="/egipt/">Egipt</Link>
              <Link href="/turcja/">Turcja</Link>
              <Link href="/grecja/">Grecja</Link>
              <Link href="/all-inclusive/">All inclusive</Link>
              <Link href="/#lotniska">Lotniska</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap foot-in">
            <div>
              <div className="logo logo-sm">
                wakacje<span>GO</span>
              </div>
              <p>Same last minute. Spakuj się i leć.</p>
            </div>
            <p className="small">
              Serwis zawiera linki partnerskie. Rezerwacji dokonujesz bezpośrednio u partnera (Wakacje.pl),
              a my możemy otrzymać prowizję bez dodatkowych kosztów dla Ciebie. Ceny i dostępność zmieniają się
              na bieżąco.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
