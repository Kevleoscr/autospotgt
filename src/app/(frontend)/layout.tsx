import type { Metadata } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import React from 'react'
import './globals.css'
import { getSiteSettings } from '@/lib/payload'
import { CurrencyProvider } from '@/components/providers/CurrencyContext'
import { TopBar } from '@/components/layout/TopBar'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FloatingWhatsApp } from '@/components/layout/FloatingWhatsApp'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const dynamic = 'force-dynamic'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3108'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Auto Spot GT | Vehículos Certificados, Financiamiento y Talleres en Guatemala',
    template: '%s | Auto Spot GT',
  },
  description:
    'Más de 50 años ofreciendo vehículos certificados en Ciudad de Guatemala. Inventario en USD y GTQ, financiamiento ágil, seguros, compra directa y Talleres Rodas.',
  openGraph: {
    type: 'website',
    locale: 'es_GT',
    siteName: 'Auto Spot GT',
  },
}

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getSiteSettings()

  return (
    <html lang="es-GT" className={`${inter.variable} ${jakarta.variable}`}>
      <body
        className="min-h-screen flex flex-col font-sans"
        style={{ ['--accent-color' as string]: settings.accentColor || '#FFCC00' }}
      >
        <CurrencyProvider
          initialRate={settings.usdToGtqRate}
          initialMode={settings.defaultDisplayCurrency}
        >
          <TopBar settings={settings} />
          <Header settings={settings} />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
          <FloatingWhatsApp settings={settings} />
        </CurrencyProvider>
      </body>
    </html>
  )
}
