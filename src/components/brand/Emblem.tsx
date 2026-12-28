import Image from "next/image";
import { cn } from "@/lib/utils";

export function Emblem({ size = 120, priority = false, className }: { size?: number; priority?: boolean; className?: string }) {
  return (
    <Image
      src="/brand/solare.svg"
      alt="Emblema Solare Beach Fashion"
      width={size}
      height={size}
      priority={priority}
      sizes={`${size}px`}
      className={cn("shrink-0", className)}
    />
  );
}
