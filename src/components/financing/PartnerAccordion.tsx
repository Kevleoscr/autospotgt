'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

interface AccordionSection {
  label: string
  items: string[]
}

export function PartnerAccordion({ sections }: { sections: AccordionSection[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const populated = sections.filter((s) => s.items.length > 0)

  return (
    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl overflow-hidden bg-white">
      {populated.map((sec, idx) => {
        const isOpen = openIdx === idx
        return (
          <div key={sec.label}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-semibold text-obsidian hover:bg-zinc-50 transition-colors"
            >
              <span>{sec.label}</span>
              <ChevronDown
                className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isOpen && (
              <ul className="px-4 pb-3.5 pt-1 space-y-1.5 text-sm text-zinc-600 bg-zinc-50/70">
                {sec.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-autospot font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}
