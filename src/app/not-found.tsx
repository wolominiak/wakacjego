import Link from "next/link";

export default function NotFound() {
  return (
    <section className="hero hero-sub">
      <div className="wrap">
        <h1>Ta strona już odleciała</h1>
        <p className="lead">Nie znaleźliśmy tej strony. Wróć na start i wybierz kierunek last minute.</p>
        <Link href="/" className="btn btn-primary">Strona główna</Link>
      </div>
    </section>
  );
}
