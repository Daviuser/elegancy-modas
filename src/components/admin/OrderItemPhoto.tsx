"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";

export function OrderItemPhoto({ src, large = false }: { src: string | null; large?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <span className={`relative grid aspect-[3/4] shrink-0 place-items-center overflow-hidden rounded-sm bg-paper-deep ${large ? "w-16 sm:w-20" : "w-12"}`}>
      {src && src !== failed ? (
        <Image src={src} alt="" fill sizes={large ? "(min-width: 640px) 80px, 64px" : "48px"}
          className="object-contain" onError={() => setFailed(src)} />
      ) : (
        <ImageOff role="img" aria-label="Foto indisponível" className="text-mute" size={18} strokeWidth={1.5} />
      )}
    </span>
  );
}
