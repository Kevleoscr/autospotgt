'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, Phone, X } from 'lucide-react'
import type { SiteSettingsData } from '@/lib/payload'

const NAV_ITEMS = [
  { label: 'Inicio', href: '/' },
  { label: 'Inventario', href: '/vehiculos' },
  { label: 'Financiamiento', href: '/financiamiento' },
  { label: 'Seguros', href: '/seguros' },
  { label: 'Vender Vehículo', href: '/vender-vehiculo' },
  { label: 'Talleres Rodas', href: '/talleres-rodas' },
  { label: 'Repuestos', href: '/repuestos' },
  { label: 'Servicios', href: '/servicios' },
  { label: 'Contacto', href: '/contacto' },
]

export function Header({ settings }: { settings: SiteSettingsData }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const telHref = `tel:${settings.phoneMain.replace(/[^+\d]/g, '')}`

  return (
    <header className="sticky top-0 z-40 bg-obsidian/95 backdrop-blur-md text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="flex items-baseline gap-1 font-display font-extrabold tracking-tight text-xl">
            <span className="text-white group-hover:text-autospot transition-colors">AUTO SPOT</span>
            <span className="bg-autospot text-obsidian text-xs font-black px-1.5 py-0.5 rounded">
              {settings.brandSubtitle || '502'}
            </span>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 2xl:px-3 py-2 rounded-lg text-[13px] 2xl:text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-autospot text-obsidian font-semibold'
                    : 'text-zinc-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={telHref}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200 hover:text-autospot bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-autospot" />
            {settings.phoneMain}
          </a>

          <Link
            href="/vehiculos"
            className="hidden md:inline-flex xl:hidden items-center bg-autospot hover:bg-autospot-hover text-obsidian font-semibold text-xs px-3.5 py-2 rounded-lg transition-colors"
          >
            Inventario
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden p-2 rounded-lg text-zinc-200 hover:text-white hover:bg-white/10"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden bg-carbon border-t border-white/10 px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-autospot text-obsidian font-semibold'
                    : 'text-zinc-200 hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </div>
      )}
    </header>
  )
}
