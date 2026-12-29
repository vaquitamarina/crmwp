import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'

/** Shared "nothing to draw yet" message for the dashboard panels. */
export function EmptyState({
  title,
  hint,
  className,
}: {
  title?: string
  hint?: string
  className?: string
}) {
  const t = useTranslations('Dashboard.emptyState')

  return (
    <div className={cn('flex h-full min-h-28 flex-col justify-center gap-1 px-2 py-6', className)}>
      <p className="text-base text-foreground">{title || t('title')}</p>
      {hint && <p className="max-w-[45ch] text-sm text-muted-foreground">{hint}</p>}
    </div>
  )
}
