import Image from "next/image";
import Link from "next/link";
import { cn, formatBRL } from "@/lib/utils";
import type { StoreProductCard } from "@/types/store";

type Props = { product: StoreProductCard; priority?: boolean; variant?: "default" | "feature" };

export function ProductCard({ product, priority = false, variant = "default" }: Props) {
  const { name, slug, price, promoPrice, imageUrl, hoverImageUrl, available } = product;
  const feature = variant === "feature";
  const discount = promoPrice !== null ? Math.round((1 - promoPrice / price) * 100) : 0;
  const sizes = feature
    ? "(min-width:1024px) 50vw, (min-width:640px) 33vw, 50vw"
    : "(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw";

  return (
    <Link href={`/produto/${slug}`} className={cn("group block", feature && "flex h-full flex-col")}>
      <div className={cn("relative overflow-hidden bg-paper-deep", feature ? "aspect-[3/4] lg:aspect-auto lg:min-h-[26rem] lg:flex-1" : "aspect-[3/4]")}>
        {imageUrl ? (
          <>
            <Image
              src={imageUrl}
              alt={name}
              fill
              priority={priority}
              sizes={sizes}
              className={cn(
                "object-contain transition-transform duration-500 ease-soft group-hover:scale-[1.04]",
                !available && "opacity-60",
              )}
            />
            {hoverImageUrl && available ? (
              <picture>
                <source media="(hover: none)" srcSet="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" />
                <Image
                  src={hoverImageUrl}
                  alt=""
                  fill
                  sizes={sizes}
                  className="hidden object-contain opacity-0 [@media(hover:hover)]:block transition-opacity duration-500 group-hover:opacity-100"
                />
              </picture>
            ) : null}
          </>
        ) : (
          <div className="grid h-full place-items-center font-display text-3xl italic text-mute/60">{name.slice(0, 1)}</div>
        )}

        <div className="absolute left-2 top-2 flex flex-col items-start gap-1.5">
          {!available ? (
            <span className="bg-paper px-3 py-1 text-[11px] tracking-[0.08em] text-ink-soft">ESGOTADO</span>
          ) : discount > 0 ? (
            <span className="bg-sea px-3 py-1 text-[11px] tracking-[0.08em] text-paper">-{discount}%</span>
          ) : null}
        </div>
      </div>

      <div className="mt-2.5 border-b border-line pb-3 sm:mt-4">
        <h3 className={cn("wrap-anywhere font-display font-medium leading-snug transition-colors duration-300 group-hover:text-sea", "text-[1.13rem] leading-tight sm:text-2xl", feature && "lg:text-3xl")}>
          {name}
        </h3>
        <p className="pt-1 tabular-nums text-sm">
          {promoPrice !== null && available ? (
            <>
              <span className="block inline-block mr-2 font-medium text-sea">{formatBRL(promoPrice)}</span>
              <span className="block inline-block mr-2 text-xs text-mute line-through">{formatBRL(price)}</span>
            </>
          ) : (
            <span className="text-ink-soft">{formatBRL(promoPrice ?? price)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}
