/**
 * Shared display config for message_templates.status.
 *
 * The DB stores Meta's raw enum (DRAFT / APPROVED / PENDING / REJECTED /
 * PAUSED / DISABLED / IN_APPEAL / PENDING_DELETION) — the UI maps it to
 * a human label + badge classes here so the template manager,
 * inbox picker, and broadcast picker stay aligned.
 */

import type { MessageTemplateStatus } from '@/types';
import { getT } from '@/lib/i18n/translate';

export interface TemplateStatusDisplay {
  label: string;
  classes: string;
}

const t = getT('TemplateStatus');

export const templateStatusConfig: Record<
  MessageTemplateStatus,
  TemplateStatusDisplay
> = {
  DRAFT: {
    label: t('DRAFT'),
    classes: 'bg-muted text-muted-foreground border-border',
  },
  PENDING: {
    label: t('PENDING'),
    classes: 'bg-tone-yellow-soft text-tone-yellow border-tone-yellow-line',
  },
  APPROVED: {
    label: t('APPROVED'),
    classes: 'bg-tone-green-soft text-tone-green border-tone-green-line',
  },
  REJECTED: {
    label: t('REJECTED'),
    classes: 'bg-tone-red-soft text-tone-red border-tone-red-line',
  },
  PAUSED: {
    label: t('PAUSED'),
    classes: 'bg-tone-yellow-soft text-tone-yellow border-tone-yellow-line',
  },
  DISABLED: {
    label: t('DISABLED'),
    classes: 'bg-tone-red-soft text-tone-red border-tone-red-line',
  },
  IN_APPEAL: {
    label: t('IN_APPEAL'),
    classes: 'bg-tone-blue-soft text-tone-blue border-tone-blue-line',
  },
  PENDING_DELETION: {
    label: t('PENDING_DELETION'),
    classes: 'bg-muted text-muted-foreground border-border',
  },
};
