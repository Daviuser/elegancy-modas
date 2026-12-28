import { Emblem } from "@/components/brand/Emblem";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

type HeroProduct = { slug: string; name: string; imageUrl: string | null };

/** Texto da abertura, compartilhado entre a versão com banner e a versão com fotos dos produtos. */
export function HeroCopy({
  title,
  subtitle,
  href,
  cta,
}: {
  title: React.ReactNode;
  subtitle: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="hero-copy">
      <p className="animate-rise eyebrow text-champagne">Moda praia</p>
      <h1 className="animate-rise mt-4 font-display text-[clamp(2.5rem,12vw,3.4rem)] leading-[0.96] sm:text-7xl xl:text-[6rem]" style={{ animationDelay: "80ms" }}>
        {title}
      </h1>
      <p className="animate-rise mt-3 max-w-md text-sm sm:mt-6 sm:text-base leading-relaxed text-paper/85" style={{ animationDelay: "180ms" }}>
        {subtitle}
      </p>
      <div className="animate-rise mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-9" style={{ animationDelay: "280ms" }}>
        <Link href={href} className={buttonClass("primary", "group h-12 rounded-lg bg-champagne px-4 sm:px-7 text-ink hover:bg-paper")}>
          {cta}
          <ArrowRight size={18} strokeWidth={1.5} className="transition-transform duration-300 ease-soft group-hover:translate-x-1" />
        </Link>
        <Link href="/catalogo?ordem=novidades" className="link-underline inline-flex min-h-11 items-center text-sm">
          Ver novidades
        </Link>
      </div>
    </div>
  );
}

export function Hero({ product: main }: { product?: HeroProduct }) {

  return (
    <section className="solare-hero">
      <HeroCopy title={<>Entre o sol<br /><em>e o mar</em></>}
        subtitle="Peças para dias longos, da primeira onda ao último raio de sol."
        href="/catalogo" cta="Explorar coleção" />
      {main?.imageUrl ? (
        <Link href={`/produto/${main.slug}`} className="hero-photo group">
          <Image src={main.imageUrl} alt={main.name} fill priority sizes="(min-width:768px) 55vw, 100vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" />
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-linear-to-t from-ink/80 to-transparent p-6 pt-20 text-sm">
            {main.name}<ArrowRight size={20} />
          </span>
        </Link>
      ) : <Emblem size={420} className="mx-auto hidden w-3/5 md:block" />}
    </section>
  );
}
