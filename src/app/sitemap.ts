import type { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3108'
  const staticRoutes = [
    '',
    '/vehiculos',
    '/financiamiento',
    '/seguros',
    '/vender-vehiculo',
    '/talleres-rodas',
    '/repuestos',
    '/servicios',
    '/contacto',
  ]

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '/vehiculos' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }))

  try {
    const payload = await getPayloadClient()
    const vehicles = await payload.find({
      collection: 'vehicles',
      where: { status: { not_equals: 'vendido' } },
      limit: 1000,
      depth: 0,
      select: {
        slug: true,
        updatedAt: true,
      },
    })
    for (const v of vehicles.docs) {
      entries.push({
        url: `${baseUrl}/vehiculos/${v.slug}`,
        lastModified: new Date(v.updatedAt),
        changeFrequency: 'daily',
        priority: 0.9,
      })
    }
  } catch {
    // Fallback seguro durante build sin DB
  }

  return entries
}
