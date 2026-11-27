import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { CurrencyCode } from './currency'
import { convertPrice } from './currency'

export async function getPayloadClient() {
  return getPayload({ config })
}

export interface SiteSettingsData {
  siteName: string
  brandSubtitle: string
  tagline: string
  announcementText: string
  announcementLink: string
  accentColor: string
  usdToGtqRate: number
  defaultDisplayCurrency: 'original' | 'USD' | 'GTQ'
  defaultInterestRate: number
  defaultDownPaymentPercent: number
  phoneMain: string
  phoneParts: string
  whatsappNumber: string
  email: string
  address: string
  hoursWeekdays: string
  hoursSaturday: string
  facebookUrl: string
  instagramUrl: string
  googleMapsQueryShowroom: string
  googleMapsQueryWorkshop: string
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  const payload = await getPayloadClient()
  const raw = await payload.findGlobal({ slug: 'site-settings' })
  return {
    siteName: raw.siteName || 'Auto Spot GT',
    brandSubtitle: raw.brandSubtitle || '502',
    tagline: raw.tagline || 'Más de 50 años ofreciendo vehículos certificados y servicios de alta calidad.',
    announcementText: raw.announcementText || '¡Inspección y avalúo gratis al vender tu vehículo con nosotros!',
    announcementLink: raw.announcementLink || '/vender-vehiculo',
    accentColor: raw.accentColor || '#FFCC00',
    usdToGtqRate: Number(raw.usdToGtqRate) || 7.75,
    defaultDisplayCurrency: (raw.defaultDisplayCurrency as 'original' | 'USD' | 'GTQ') || 'original',
    defaultInterestRate: Number(raw.defaultInterestRate) || 11.5,
    defaultDownPaymentPercent: Number(raw.defaultDownPaymentPercent) || 20,
    phoneMain: raw.phoneMain || '(+502) 2270-0029',
    phoneParts: raw.phoneParts || '(+502) 5528-5850',
    whatsappNumber: raw.whatsappNumber || '50237690020',
    email: raw.email || 'info@autospotgt.com',
    address: raw.address || '15 av. 5-51 zona 13, Ciudad de Guatemala',
    hoursWeekdays: raw.hoursWeekdays || 'Lunes a Viernes: 8:00am - 6:00pm',
    hoursSaturday: raw.hoursSaturday || 'Sábados: 8:00am - 4:00pm',
    facebookUrl: raw.facebookUrl || 'https://www.facebook.com/profile.php?id=100086472571463',
    instagramUrl: raw.instagramUrl || 'https://www.instagram.com/autospot.gt/',
    googleMapsQueryShowroom: raw.googleMapsQueryShowroom || '15 Avenida 5-51 Zona 13, Ciudad de Guatemala',
    googleMapsQueryWorkshop: raw.googleMapsQueryWorkshop || 'Talleres Rodas, Ciudad de Guatemala',
  }
}

export async function getHomePage() {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'home-page', depth: 2 })
}

export async function getServicesContent() {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'services-content' })
}

export async function getInventoryFilterOptions() {
  const payload = await getPayloadClient()
  const [brands, categories] = await Promise.all([
    payload.find({ collection: 'brands', limit: 100, sort: 'sortOrder' }),
    payload.find({ collection: 'vehicle-categories', limit: 100, sort: 'sortOrder' }),
  ])
  return {
    brands: brands.docs,
    categories: categories.docs,
  }
}

export interface VehicleQueryParams {
  q?: string
  marca?: string
  categoria?: string
  transmision?: string
  combustible?: string
  estado?: string
  blindado?: string
  anioMin?: number
  anioMax?: number
  kmMax?: number
  precioMin?: number
  precioMax?: number
  monedaFiltro?: CurrencyCode
  orden?: string
  page?: number
  limit?: number
}

export async function queryVehicles(params: VehicleQueryParams, usdToGtqRate: number) {
  const payload = await getPayloadClient()
  const conditions: Where[] = []

  if (params.q && params.q.trim().length > 0) {
    const q = params.q.trim()
    conditions.push({
      or: [
        { title: { contains: q } },
        { engine: { contains: q } },
        { exteriorColor: { contains: q } },
        { stockCode: { contains: q } },
      ],
    })
  }

  if (params.marca) {
    const brandDoc = await payload.find({
      collection: 'brands',
      where: { slug: { equals: params.marca } },
      limit: 1,
    })
    if (brandDoc.docs[0]) {
      conditions.push({ brand: { equals: brandDoc.docs[0].id } })
    } else {
      return { docs: [], totalDocs: 0, totalPages: 1, page: 1 }
    }
  }

  if (params.categoria) {
    const catDoc = await payload.find({
      collection: 'vehicle-categories',
      where: { slug: { equals: params.categoria } },
      limit: 1,
    })
    if (catDoc.docs[0]) {
      conditions.push({ category: { equals: catDoc.docs[0].id } })
    } else {
      return { docs: [], totalDocs: 0, totalPages: 1, page: 1 }
    }
  }

  if (params.transmision) {
    conditions.push({ transmission: { equals: params.transmision } })
  }
  if (params.combustible) {
    conditions.push({ fuelType: { equals: params.combustible } })
  }
  if (params.estado) {
    conditions.push({ status: { equals: params.estado } })
  }
  if (params.blindado === 'true') {
    conditions.push({ isArmored: { equals: true } })
  }
  if (params.anioMin) {
    conditions.push({ year: { greater_than_equal: params.anioMin } })
  }
  if (params.anioMax) {
    conditions.push({ year: { less_than_equal: params.anioMax } })
  }
  if (params.kmMax) {
    conditions.push({ mileageKm: { less_than_equal: params.kmMax } })
  }

  const where: Where = conditions.length > 0 ? { and: conditions } : {}

  // Obtenemos todos los resultados que cumplen filtros base para aplicar rango de precio normalizado USD/GTQ
  const allMatched = await payload.find({
    collection: 'vehicles',
    where,
    depth: 2,
    limit: 500,
    sort: '-createdAt',
  })

  const filterCurrency: CurrencyCode = params.monedaFiltro || 'USD'
  let docs = allMatched.docs.filter((doc) => {
    const amount = Number(doc.priceAmount || 0)
    const baseCur = (doc.currency as CurrencyCode) || 'USD'
    const normalized = convertPrice(amount, baseCur, filterCurrency, usdToGtqRate)
    if (params.precioMin && normalized < params.precioMin) return false
    if (params.precioMax && normalized > params.precioMax) return false
    return true
  })

  // Ordenamiento
  const orden = params.orden || 'recientes'
  docs = [...docs].sort((a, b) => {
    const priceA = convertPrice(Number(a.priceAmount || 0), (a.currency as CurrencyCode) || 'USD', 'USD', usdToGtqRate)
    const priceB = convertPrice(Number(b.priceAmount || 0), (b.currency as CurrencyCode) || 'USD', 'USD', usdToGtqRate)
    if (orden === 'precio_asc') return priceA - priceB
    if (orden === 'precio_desc') return priceB - priceA
    if (orden === 'anio_desc') return Number(b.year || 0) - Number(a.year || 0)
    if (orden === 'km_asc') return Number(a.mileageKm || 0) - Number(b.mileageKm || 0)
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const limit = params.limit || 12
  const totalDocs = docs.length
  const totalPages = Math.max(1, Math.ceil(totalDocs / limit))
  const page = Math.min(totalPages, Math.max(1, params.page || 1))
  const start = (page - 1) * limit

  return {
    docs: docs.slice(start, start + limit),
    totalDocs,
    totalPages,
    page,
  }
}
