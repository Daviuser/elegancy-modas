import Image, { getImageProps } from "next/image";
import { HeroCopy } from "@/components/store/Hero";

type Props = {
  title: string;
  subtitle: string | null;
  linkUrl: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
};

export function BannerHero({ title, subtitle, linkUrl, imageUrl, mobileImageUrl }: Props) {
  const mobile = mobileImageUrl && getImageProps({ src: mobileImageUrl, alt: "", fill: true, sizes: "100vw" }).props;
  return (
    <section className="solare-hero">
      <HeroCopy
        title={title}
        subtitle={subtitle ?? "Descubra a seleção de moda praia da estação."}
        href={linkUrl ?? "/catalogo"}
        cta={linkUrl ? "Saiba mais" : "Ver a coleção"}
      />
      <picture className="hero-photo">
        {mobile && <source media="(max-width: 767px)" srcSet={mobile.srcSet ?? mobile.src} sizes="100vw" />}
        <Image src={imageUrl} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width:768px) 54vw, 100vw" className="object-cover" />
      </picture>
    </section>
  );
}
