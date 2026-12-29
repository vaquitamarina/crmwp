"use client";

import { parseISO } from "date-fns";
import type { Deal } from "@/types";
import { Check, X } from "@/components/icons";
import { initialClass } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/currency";
import { useLocale, useTranslations } from "next-intl";

interface DealCardProps {
  deal: Deal;
  onEdit: (deal: Deal) => void;
  isOverlay?: boolean;
}

function formatDate(dateStr: string, locale: string) {
  return parseISO(dateStr).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initials(name?: string, fallback?: string) {
  const source = (name || fallback || "?").trim();
  if (!source) return "?";
  return source.charAt(0).toUpperCase();
}

export function DealCard({ deal, onEdit, isOverlay }: DealCardProps) {
  const t = useTranslations("Pipelines.card");
  const locale = useLocale();
  const contactLabel = deal.contact?.name || deal.contact?.phone || t("noContact");
  const contactInitial = initials(deal.contact?.name, deal.contact?.phone);
  const assigneeLabel = deal.assignee?.full_name || null;

  return (
    <button
      type="button"
      onClick={(e) => {
        // `onClick` still fires after a non-drag tap because the PointerSensor
        // requires 5px movement before it counts as a drag.
        if (isOverlay) return;
        e.stopPropagation();
        onEdit(deal);
      }}
      className={`group relative w-full cursor-pointer rounded-[9px] border border-border bg-card px-[15px] py-[13px] text-left transition-colors ${
        isOverlay
          ? "shadow-lg"
          : "hover:border-input hover:bg-accent/50"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="flex-1 text-sm font-medium leading-snug text-foreground break-words">
          {deal.title}
        </h4>
        {deal.status === "won" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-tone-green-soft px-2 py-0.5 text-[12px] font-medium text-tone-green">
            <Check className="h-3 w-3" />
            {t("won")}
          </span>
        )}
        {deal.status === "lost" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-tone-red-soft px-2 py-0.5 text-[12px] font-medium text-tone-red">
            <X className="h-3 w-3" />
            {t("lost")}
          </span>
        )}
      </div>

      {/* Who it is for */}
      <div className="mt-2 flex items-center gap-2">
        <span className={cn("flex size-6 shrink-0 items-center justify-center text-[12px]", initialClass(contactInitial))}>
          {contactInitial}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{contactLabel}</span>
      </div>

      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-foreground">
          {formatCurrency(deal.value, deal.currency)}
        </span>
        {deal.expected_close_date && (
          <span className="text-[12px] text-muted-foreground">
            {formatDate(deal.expected_close_date, locale)}
          </span>
        )}
      </div>
      {assigneeLabel && (
        <p className="mt-1 truncate text-[12px] text-muted-foreground">{assigneeLabel}</p>
      )}
    </button>
  );
}
