'use client'

import Link from 'next/link'
import { Clock, Mail, Sparkles } from 'lucide-react'
import type { SiteSettingsData } from '@/lib/payload'
import { useCurrency } from '@/components/providers/CurrencyContext'
import type { CurrencyDisplayMode } from '@/lib/currency'

export function TopBar({ settings }: { settings: SiteSettingsData }) {
  const { currencyMode, setCurrencyMode } = useCurrency()

  const modes: Array<{ value: CurrencyDisplayMode; label: string }> = [
    { value: 'original', label: 'Original' },
    { value: 'USD', label: 'USD $' },
    { value: 'GTQ', label: 'GTQ Q' },
  ]

  return (
    <div className="bg-autospot text-obsidian text-xs font-medium border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={settings.announcementLink || '/vender-vehiculo'}
            className="inline-flex items-center gap-1.5 font-semibold hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{settings.announcementText}</span>
          </Link>
          <span className="hidden md:inline-flex items-center gap-1.5 text-obsidian/80">
            <Clock className="w-3.5 h-3.5" />
            {settings.hoursWeekdays} / {settings.hoursSaturday}
          </span>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <a
            href={`mailto:${settings.email}`}
            className="hidden sm:inline-flex items-center gap-1 hover:underline font-medium"
          >
            <Mail className="w-3.5 h-3.5" />
            {settings.email}
          </a>

          <div
            className="inline-flex items-center bg-obsidian/10 rounded-full p-0.5"
            role="group"
            aria-label="Selector de moneda"
          >
            {modes.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setCurrencyMode(m.value)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                  currencyMode === m.value
                    ? 'bg-obsidian text-white shadow-sm'
                    : 'text-obsidian/80 hover:text-obsidian'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
