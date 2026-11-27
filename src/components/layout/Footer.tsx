import Link from 'next/link'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import type { SiteSettingsData } from '@/lib/payload'

export function Footer({ settings }: { settings: SiteSettingsData }) {
  const telHref = `tel:${settings.phoneMain.replace(/[^+\d]/g, '')}`

  return (
    <footer className="bg-obsidian text-zinc-300 border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="flex items-baseline gap-1 font-display font-extrabold tracking-tight text-2xl">
            <span className="text-white">AUTO SPOT</span>
            <span className="bg-autospot text-obsidian text-xs font-black px-1.5 py-0.5 rounded">
              {settings.brandSubtitle || '502'}
            </span>
          </div>
          <p className="text-sm text-zinc-400 leading-relaxed">{settings.tagline}</p>
          <div className="flex items-center gap-3 pt-1">
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-autospot hover:text-obsidian text-xs font-semibold transition-colors"
            >
              Facebook
            </a>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-autospot hover:text-obsidian text-xs font-semibold transition-colors"
            >
              Instagram
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-white font-display font-bold text-sm uppercase tracking-wider mb-4">
            Explorar
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/vehiculos" className="hover:text-autospot transition-colors">Inventario de Vehículos</Link></li>
            <li><Link href="/financiamiento" className="hover:text-autospot transition-colors">Financiamiento</Link></li>
            <li><Link href="/seguros" className="hover:text-autospot transition-colors">Seguros</Link></li>
            <li><Link href="/vender-vehiculo" className="hover:text-autospot transition-colors">Vender mi Vehículo</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-display font-bold text-sm uppercase tracking-wider mb-4">
            Servicios
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/talleres-rodas" className="hover:text-autospot transition-colors">Talleres Rodas</Link></li>
            <li><Link href="/repuestos" className="hover:text-autospot transition-colors">Repuestos (InParts)</Link></li>
            <li><Link href="/servicios" className="hover:text-autospot transition-colors">Inspección e Importación</Link></li>
            <li><Link href="/contacto" className="hover:text-autospot transition-colors">Contacto y Ubicación</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-display font-bold text-sm uppercase tracking-wider mb-4">
            Showroom Zona 13
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-autospot shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-autospot shrink-0" />
              <a href={telHref} className="hover:text-autospot transition-colors">{settings.phoneMain}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-autospot shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-autospot transition-colors">{settings.email}</a>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-autospot shrink-0 mt-0.5" />
              <span className="text-xs text-zinc-400">
                {settings.hoursWeekdays}<br />{settings.hoursSaturday}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-autospot text-obsidian text-xs font-semibold py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} {settings.siteName} — Todos los derechos reservados.</span>
          <span>1 USD = Q{settings.usdToGtqRate.toFixed(2)} (Tipo de cambio referencial)</span>
        </div>
      </div>
    </footer>
  )
}
