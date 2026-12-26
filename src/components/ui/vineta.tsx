import { cn } from "@/lib/utils";

const PLANTAS = { semilla: "planta1", brote: "planta2", girasol: "planta3" };

/** Pixel plant on a patch of grass, for account-level empty states only. */
export function Vineta({ planta, className }: { planta: keyof typeof PLANTAS; className?: string }) {
  return (
    <div aria-hidden className={cn("vineta", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- next/image would resample the pixel art */}
      <img src={`/arte/${PLANTAS[planta]}.png`} alt="" width={80} height={96} />
    </div>
  );
}
