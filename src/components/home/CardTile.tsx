import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CardTileData, CardTileVariant } from "@/lib/card-content";

export function CardTile({ item, variant }: { item: CardTileData; variant: CardTileVariant }) {
  const variantClass = variant === "category" ? "card-tile--category" : "card-tile--style";
  return (
    <Link
      href={item.href}
      aria-label={variant === "category" ? `View ${item.title} pieces` : `Explore the ${item.title} ring style: ${item.description}`}
      className={`card-tile ${variantClass} group block`}
    >
      <div className="card-tile__image">
        <Image
          src={item.image}
          alt={item.alt}
          width={1200}
          height={1500}
          sizes={variant === "category" ? "(max-width: 768px) 46vw, 25vw" : "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"}
          loading="lazy"
          className="object-cover"
        />
      </div>
      <div className="card-tile__panel">
        <div className="card-tile__copy">
          <h3>{item.title}</h3>
          <p>{variant === "category" ? "View Pieces" : item.description}</p>
        </div>
        <ArrowRight className="card-tile__arrow" aria-hidden="true" />
      </div>
    </Link>
  );
}
