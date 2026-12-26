/**
 * Shared status badge config for broadcasts + recipients.
 *
 * Previously `statusConfig` was defined inline in both
 * /broadcasts/page.tsx and /broadcasts/[id]/page.tsx with slight
 * drift risk. One source of truth now.
 *
 * Badge shape: tone-*-soft fill + tone-* text + tone-*-line border (see
 * globals.css); neutral statuses use the muted tokens instead.
 */

import type { BroadcastStatus, RecipientStatus } from "@/types";

export interface StatusDisplay {
  label: string;
  classes: string;
  /**
   * Set true for statuses that should pulse in the UI to convey
   * "live / in-flight" — currently only `sending`.
   */
  pulse?: boolean;
}

export const broadcastStatusConfig: Record<BroadcastStatus, StatusDisplay> = {
  draft: {
    label: "draft",
    classes: "bg-muted text-muted-foreground border-border",
  },
  scheduled: {
    label: "scheduled",
    classes: "bg-tone-blue-soft text-tone-blue border-tone-blue-line",
  },
  sending: {
    label: "sending",
    classes: "bg-tone-yellow-soft text-tone-yellow border-tone-yellow-line",
    pulse: true,
  },
  sent: {
    label: "sent",
    classes: "bg-tone-green-soft text-tone-green border-tone-green-line",
  },
  failed: {
    label: "failed",
    classes: "bg-tone-red-soft text-tone-red border-tone-red-line",
  },
};

export const recipientStatusConfig: Record<RecipientStatus, StatusDisplay> = {
  pending: {
    label: "pending",
    classes: "bg-muted text-muted-foreground border-border",
  },
  sent: {
    label: "sent",
    classes: "bg-tone-blue-soft text-tone-blue border-tone-blue-line",
  },
  delivered: {
    label: "delivered",
    classes: "bg-tone-green-soft text-tone-green border-tone-green-line",
  },
  read: {
    label: "read",
    classes: "bg-tone-green-soft text-tone-green border-tone-green-line",
  },
  replied: {
    label: "replied",
    classes: "bg-tone-green-soft text-tone-green border-tone-green-line",
  },
  failed: {
    label: "failed",
    classes: "bg-tone-red-soft text-tone-red border-tone-red-line",
  },
};

/**
 * Tolerant lookup — callers often have a generic string status
 * coming from Supabase. Falls back to the "draft" / "pending"
 * entry so the UI never crashes on an unknown value.
 */
export function getBroadcastStatus(status: string): StatusDisplay {
  return (
    broadcastStatusConfig[status as BroadcastStatus] ??
    broadcastStatusConfig.draft
  );
}

export function getRecipientStatus(status: string): StatusDisplay {
  return (
    recipientStatusConfig[status as RecipientStatus] ??
    recipientStatusConfig.pending
  );
}

export const RECIPIENT_STATUSES: readonly RecipientStatus[] = [
  "pending",
  "sent",
  "delivered",
  "read",
  "replied",
  "failed",
];

const RECIPIENT_SUCCESS_LADDER: readonly RecipientStatus[] = [
  "pending",
  "sent",
  "delivered",
  "read",
  "replied",
];

const RECIPIENT_STATUSES_THAT_CAN_FAIL: readonly RecipientStatus[] = [
  "pending",
  "sent",
];

export function isRecipientStatus(value: string): value is RecipientStatus {
  return (RECIPIENT_STATUSES as readonly string[]).includes(value);
}

export function isValidRecipientTransition(
  current: RecipientStatus,
  incoming: RecipientStatus
): boolean {
  if (incoming === "failed") {
    return RECIPIENT_STATUSES_THAT_CAN_FAIL.includes(current);
  }
  if (current === "failed") return false;
  return (
    RECIPIENT_SUCCESS_LADDER.indexOf(incoming) >
    RECIPIENT_SUCCESS_LADDER.indexOf(current)
  );
}

export function allowedPredecessors(next: RecipientStatus): RecipientStatus[] {
  return RECIPIENT_STATUSES.filter((current) =>
    isValidRecipientTransition(current, next)
  );
}
