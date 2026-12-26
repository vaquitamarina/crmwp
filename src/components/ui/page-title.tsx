import { cn } from "@/lib/utils";

/** Page title in two tones: what this is, then a calmer line about it. */
export function PageTitle({
  title,
  lead,
  as: Tag = "h1",
  className,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        "max-w-[32em] text-[clamp(1.3rem,1.1rem+0.8vw,1.7rem)] leading-[1.22] font-normal tracking-[-0.014em] text-balance [overflow-wrap:anywhere] text-foreground",
        className,
      )}
    >
      {title}
      {lead ? (
        <>
          . <span className="text-muted-foreground">{lead}</span>
        </>
      ) : null}
    </Tag>
  );
}
