'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useTranslations } from 'next-intl'

import type { DashboardOverview } from '@/lib/dashboard/overview'
import { cn } from '@/lib/utils'
import { FailedMessagesDialog } from './failed-messages-dialog'
import { Skeleton } from './skeleton'

const ROW_CLASS =
  'group grid w-full grid-cols-[1.75rem_minmax(0,1fr)] items-baseline rounded-sm py-3 text-left'

function RowBody({ value, label, meta, urgent }: { value: number; label: string; meta: string; urgent?: boolean }) {
  return (
    <>
      <span
        className={cn(
          'text-xl leading-tight',
          urgent ? 'text-status-critical' : 'text-status-warning',
        )}
      >
        {value}
      </span>
      <span>
        <span className="block text-sm font-medium text-foreground underline-offset-4 group-hover:underline">
          {label}
        </span>
        <span className="block text-xs text-muted-foreground">{meta}</span>
      </span>
    </>
  )
}

/** What needs someone besides the reply queue. Only lists what is actually pending. */
export function AttentionList({
  data,
  onlineCount,
}: {
  data: DashboardOverview | null
  onlineCount: number
}) {
  const t = useTranslations('Dashboard.overview.attention')
  const [failedOpen, setFailedOpen] = useState(false)

  if (!data) return <Skeleton className="h-52 w-full" />

  const a = data.attention

  return (
    <section>
      <h2 className="text-lg tracking-[-0.014em] text-foreground">{t('title')}</h2>
      {a.unassigned + a.windowsClosing + a.failed === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">{t('clear')}</p>
      ) : (
        <ul className="mt-1 divide-y divide-border">
          {a.unassigned > 0 ? (
            <li>
              <Link href="/inbox?filter=unassigned" className={ROW_CLASS}>
                <RowBody value={a.unassigned} label={t('unassigned')} meta={t('onlineNow', { count: onlineCount })} />
              </Link>
            </li>
          ) : null}
          {a.windowsClosing > 0 ? (
            <li>
              <Link href="/inbox?filter=expiring" className={ROW_CLASS}>
                <RowBody value={a.windowsClosing} label={t('closing')} meta={t('closingMeta')} />
              </Link>
            </li>
          ) : null}
          {a.failed > 0 ? (
            <li>
              <button type="button" className={ROW_CLASS} onClick={() => setFailedOpen(true)}>
                <RowBody value={a.failed} label={t('failed')} meta={t('failedMeta')} urgent />
              </button>
            </li>
          ) : null}
        </ul>
      )}
      <FailedMessagesDialog
        open={failedOpen}
        onOpenChange={setFailedOpen}
        messages={a.failedMessages}
        total={a.failed}
      />
    </section>
  )
}
