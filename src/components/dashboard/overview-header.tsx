'use client'

import { useRouter } from 'next/navigation'
import { Briefcase, ChevronDown, Plus, Radio, UserPlus, Zap } from '@/components/icons'
import { useTranslations } from 'next-intl'

import { PageTitle } from '@/components/ui/page-title'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  minutesBetween,
  needsSetup,
  type DashboardOverview,
} from '@/lib/dashboard/overview'
import { cn } from '@/lib/utils'
import { useFormatDuration } from './use-format-duration'
import { WhatsAppHealthChip } from './whatsapp-health-chip'

const NEW_ITEMS = [
  { key: 'newContact', href: '/contacts', icon: UserPlus },
  { key: 'newDeal', href: '/pipelines', icon: Briefcase },
  { key: 'newBroadcast', href: '/broadcasts/new', icon: Radio },
  { key: 'newAutomation', href: '/automations/new', icon: Zap },
] as const

function partOfDay(date: Date): 'morning' | 'afternoon' | 'evening' {
  const h = date.getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}

/** Greeting over the landing's park: daylight until six, sunset after that and in dark mode. */
export function OverviewHeader({
  data,
  now,
  name,
}: {
  data: DashboardOverview | null
  now: number
  name: string | null
}) {
  const t = useTranslations('Dashboard.overview.header')
  const router = useRouter()
  const formatDuration = useFormatDuration()
  const firstName = name?.trim().split(/\s+/)[0] || null
  const part = partOfDay(new Date(now))

  let context: string | null = null
  if (data) {
    const a = data.attention
    if (needsSetup(data.setup)) context = t('contextSetup')
    else if (a.waiting > 0 && a.oldestWaitingSince)
      context = t('contextWaiting', {
        count: a.waiting,
        wait: formatDuration(minutesBetween(a.oldestWaitingSince, now)),
      })
    else context = t('contextClear')
  }

  return (
    <header
      className={cn(
        'parque -mx-4 -mt-4 px-4 sm:-mx-6 sm:-mt-6 sm:px-6 lg:-mx-8 lg:-mt-8 lg:px-8',
        part === 'evening' && 'tarde',
      )}
    >
      <div className="min-h-[3.5rem] xl:min-h-[5.5rem]">
        {data ? (
          <PageTitle
            title={firstName ? t(`greeting.${part}`, { name: firstName }) : t(`greetingNoName.${part}`)}
            lead={context}
            className="max-w-[21em] text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] leading-[1.18] xl:text-white xl:[&>span]:text-[#dcecfa]"
          />
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(buttonVariants(), 'xl:bg-white xl:text-[#25282b] xl:hover:bg-[#e6eef6] xl:data-popup-open:bg-[#e6eef6]')}
          >
            <Plus aria-hidden />
            {t('new')}
            <ChevronDown className="opacity-70" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {NEW_ITEMS.map(({ key, href, icon: Icon }) => (
              <DropdownMenuItem key={key} onClick={() => router.push(href)}>
                <Icon aria-hidden />
                {t(key)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <WhatsAppHealthChip />
      </div>
    </header>
  )
}
