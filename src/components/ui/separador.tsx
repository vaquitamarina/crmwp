import { cn } from "@/lib/utils";

/** Pixel ornament between two large blocks of a long page. Not for lists or tables. */
export function Separador({ className }: { className?: string }) {
  return <div aria-hidden className={cn("adorno", className)} />;
}
