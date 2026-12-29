'use client'

import type { ReactNode } from 'react'
import { useFormatter, useTranslations } from 'next-intl'

import { ArrowDown, ArrowUp } from '@/components/icons'
import { LabelHint } from '@/components/ui/label-hint'
import { formatCurrency } from '@/lib/currency'
import { compare, ratio, type Change, type DashboardOverview } from '@/lib/dashboard/overview'
import { cn } from '@/lib/utils'
import { Skeleton } from './skeleton'
import { useFormatDuration } from './use-format-duration'

const TONE_CLASS = {
  good: 'text-status-good',
  bad: 'text-status-critical',
  neutral: 'text-muted-foreground',
} as const

function Delta({ change }: { change: Change }) {
  const t = useTranslations('Dashboard.overview.kpi')
  const Icon = change.trend === 'up' ? ArrowUp : change.trend === 'down' ? ArrowDown : null
  const tone =
    change.tone === 'good' ? t('better') : change.tone === 'bad' ? t('worse') : t('unchanged')
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium', TONE_CLASS[change.tone])}>
      {Icon ? <Icon className="size-3" aria-hidden /> : null}
      {change.percent != null
        ? `${Math.abs(change.percent)}%`
        : change.trend === 'flat'
          ? t('noComparison')
          : t('new')}
      {change.trend === 'flat' ? null : <span className="sr-only">{tone}</span>}
    </span>
  )
}

function Figure({
  label,
  hint,
  value,
  note,
  change,
}: {
  label: string
  hint: string
  value: string
  note?: ReactNode
  change: Change
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3.5">
      <dt className="text-sm text-muted-foreground">
        <LabelHint label={label} hint={hint} />
      </dt>
      <dd className="text-right text-xl leading-tight tracking-[-0.014em] text-foreground">{value}</dd>
      <dd className="text-xs text-muted-foreground">{note}</dd>
      <dd className="text-right">
        <Delta change={change} />
      </dd>
    </div>
  )
}

/** The period's figures as a plain ledger; the section heading says what they compare with. */
export function KpiList({ data, currency }: { data: DashboardOverview | null; currency: string }) {
  const t = useTranslations('Dashboard.overview.kpi')
  const format = useFormatter()
  const formatDuration = useFormatDuration()

  if (!data) return <Skeleton className="h-[380px] w-full" />

  const { kpis, replies } = data
  const readRate = ratio(kpis.broadcastRead, kpis.broadcastDelivered)
  const readRatePrevious = ratio(kpis.broadcastReadPrevious, kpis.broadcastDeliveredPrevious)

  return (
    <dl className="divide-y divide-border border-y border-border">
      <Figure
        label={t('newConversations')}
        hint={t('newConversationsInfo')}
        value={format.number(kpis.newConversations)}
        change={compare(kpis.newConversations, kpis.newConversationsPrevious)}
      />
      <Figure
        label={t('medianReply')}
        hint={t('medianReplyInfo')}
        value={replies.medianHuman == null ? t('none') : formatDuration(replies.medianHuman)}
        note={t('target', { minutes: data.replyTargetMinutes })}
        change={compare(replies.medianHuman, replies.medianHumanPrevious, true)}
      />
      <Figure
        label={t('resolved')}
        hint={t('resolvedInfo')}
        value={format.number(kpis.resolved)}
        change={compare(kpis.resolved, kpis.resolvedPrevious)}
      />
      <Figure
        label={t('dealsWon')}
        hint={t('dealsWonInfo')}
        value={format.number(kpis.dealsWon)}
        note={formatCurrency(kpis.dealsWonValue, currency)}
        change={compare(kpis.dealsWon, kpis.dealsWonPrevious)}
      />
      <Figure
        label={t('readRate')}
        hint={t('readRateInfo')}
        value={
          readRate == null
            ? t('none')
            : format.number(readRate, { style: 'percent', maximumFractionDigits: 0 })
        }
        note={
          kpis.broadcastDelivered
            ? t('readOfDelivered', {
                read: format.number(kpis.broadcastRead),
                delivered: format.number(kpis.broadcastDelivered),
              })
            : t('noBroadcasts')
        }
        change={compare(readRate, readRatePrevious)}
      />
    </dl>
  )
}
