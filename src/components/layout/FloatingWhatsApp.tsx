'use client'

import { MessageCircle } from 'lucide-react'
import type { SiteSettingsData } from '@/lib/payload'
import { buildWhatsAppUrl } from '@/lib/labels'

export function FloatingWhatsApp({ settings }: { settings: SiteSettingsData }) {
  const url = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hola Auto Spot GT, me gustaría recibir asesoría sobre su inventario y servicios.',
  )

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp a Auto Spot GT"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold text-sm px-4 py-3 rounded-full shadow-lg shadow-black/25 transition-transform hover:scale-105"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  )
}
