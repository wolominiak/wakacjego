import { offerLink, type Filter } from "@/lib/links";

export function OfferButton({
  filter,
  children,
  variant = "primary",
}: {
  filter: Filter;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}) {
  return (
    <a
      className={`btn btn-${variant}`}
      href={offerLink(filter)}
      target="_blank"
      rel="sponsored nofollow noopener"
    >
      {children}
    </a>
  );
}
