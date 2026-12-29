import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** A figure's label that explains, on hover or focus, how it is calculated. */
export function LabelHint({ label, hint }: { label: string; hint: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={`${label}. ${hint}`}
        className="toque cursor-help rounded-sm text-left underline decoration-muted-foreground/50 decoration-dotted underline-offset-4 hover:text-foreground"
      >
        {label}
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-left">{hint}</TooltipContent>
    </Tooltip>
  );
}
