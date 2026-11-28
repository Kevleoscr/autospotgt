import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { CurrencyCode } from './currency'
import { convertPrice } from './currency'
import { CACHE_TAGS } from './cache'
import { isSafeHref, isValidHexColor } from './security'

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

const VEHICLE_CARD_SELECT = {
  title: true,
  slug: true,
  status: true,
  featured: true,
  spotCertified: true,
  isArmored: true,
  priceAmount: true,
  currency: true,
  year: true,
  mileageKm: true,
  transmission: true,
  fuelType: true,
  brand: true,
  category: true,
  primaryImage: true,
  createdAt: true,
} as const

const fetchSiteSettingsCached = unstable_cache(
  async (): Promise<SiteSettingsData> => {
    const payload = await getPayloadClient()
    const raw = await payload.findGlobal({ slug: 'site-settings' })
    const defaultFb = 'https://www.facebook.com/profile.php?id=100086472571463'
    const defaultIg = 'https://www.instagram.com/autospot.gt/'

    return {
      siteName: raw.siteName || 'Auto Spot GT',
      brandSubtitle: raw.brandSubtitle || '502',
      tagline:
        raw.tagline ||
        'Más de 50 años ofreciendo vehículos certificados y servicios de alta calidad.',
      announcementText:
        raw.announcementText ||
        '¡Inspección y avalúo gratis al vender tu vehículo con nosotros!',
      announcementLink: isSafeHref(raw.announcementLink, { allowRelative: true })
        ? String(raw.announcementLink).trim()
        : '/vender-vehiculo',
      accentColor: isValidHexColor(raw.accentColor)
        ? String(raw.accentColor).trim()
        : '#FFCC00',
      usdToGtqRate: Number(raw.usdToGtqRate) || 7.75,
      defaultDisplayCurrency:
        (raw.defaultDisplayCurrency as 'original' | 'USD' | 'GTQ') || 'original',
      defaultInterestRate: Number(raw.defaultInterestRate) || 11.5,
      defaultDownPaymentPercent: Number(raw.defaultDownPaymentPercent) || 20,
      phoneMain: raw.phoneMain || '(+502) 2270-0029',
      phoneParts: raw.phoneParts || '(+502) 5528-5850',
      whatsappNumber: raw.whatsappNumber || '50237690020',
      email: raw.email || 'info@autospotgt.com',
      address: raw.address || '15 av. 5-51 zona 13, Ciudad de Guatemala',
      hoursWeekdays: raw.hoursWeekdays || 'Lunes a Viernes: 8:00am - 6:00pm',
      hoursSaturday: raw.hoursSaturday || 'Sábados: 8:00am - 4:00pm',
      facebookUrl: isSafeHref(raw.facebookUrl, { allowRelative: false })
        ? String(raw.facebookUrl).trim()
        : defaultFb,
      instagramUrl: isSafeHref(raw.instagramUrl, { allowRelative: false })
        ? String(raw.instagramUrl).trim()
        : defaultIg,
      googleMapsQueryShowroom:
        raw.googleMapsQueryShowroom || '15 Avenida 5-51 Zona 13, Ciudad de Guatemala',
      googleMapsQueryWorkshop:
        raw.googleMapsQueryWorkshop || 'Talleres Rodas, Ciudad de Guatemala',
    }
  },
  ['site-settings'],
  { revalidate: 300, tags: [CACHE_TAGS.siteSettings] },
)

export const getSiteSettings = cache(async (): Promise<SiteSettingsData> => {
  return fetchSiteSettingsCached()
})

const fetchHomePageCached = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'home-page', depth: 2 })
  },
  ['home-page'],
  { revalidate: 300, tags: [CACHE_TAGS.homePage] },
)

export const getHomePage = cache(async () => {
  return fetchHomePageCached()
})

const fetchServicesContentCached = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'services-content' })
  },
  ['services-content'],
  { revalidate: 300, tags: [CACHE_TAGS.servicesContent] },
)

export const getServicesContent = cache(async () => {
  return fetchServicesContentCached()
})

const fetchInventoryFilterOptionsCached = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const [brands, categories] = await Promise.all([
      payload.find({ collection: 'brands', limit: 100, sort: 'sortOrder', depth: 0 }),
      payload.find({ collection: 'vehicle-categories', limit: 100, sort: 'sortOrder', depth: 0 }),
    ])
    return {
      brands: brands.docs,
      categories: categories.docs,
    }
  },
  ['inventory-filter-options'],
  { revalidate: 300, tags: [CACHE_TAGS.taxonomy] },
)

export const getInventoryFilterOptions = cache(async () => {
  return fetchInventoryFilterOptionsCached()
})

const fetchFeaturedVehiclesCached = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'vehicles',
      where: { featured: { equals: true } },
      depth: 1,
      limit: 6,
      sort: '-createdAt',
      select: VEHICLE_CARD_SELECT,
    })
    return res.docs
  },
  ['featured-vehicles'],
  { revalidate: 300, tags: [CACHE_TAGS.vehicles] },
)

export const getFeaturedVehicles = cache(async () => {
  return fetchFeaturedVehiclesCached()
})

const fetchFinancingPartnersCached = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'financing-partners',
      where: { active: { equals: true } },
      sort: 'sortOrder',
      limit: 12,
      depth: 0,
    })
    return res.docs
  },
  ['financing-partners'],
  { revalidate: 300, tags: [CACHE_TAGS.financingPartners] },
)

export const getFinancingPartners = cache(async () => {
  return fetchFinancingPartnersCached()
})

const fetchInsurancePartnersCached = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'insurance-partners',
      where: { active: { equals: true } },
      sort: 'sortOrder',
      limit: 12,
      depth: 0,
    })
    return res.docs
  },
  ['insurance-partners'],
  { revalidate: 300, tags: [CACHE_TAGS.insurancePartners] },
)

export const getInsurancePartners = cache(async () => {
  return fetchInsurancePartnersCached()
})

export const getVehicleBySlug = cache(async (slug: string) => {
  const fetchBySlug = unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const res = await payload.find({
        collection: 'vehicles',
        where: { slug: { equals: slug } },
        depth: 2,
        limit: 1,
      })
      return res.docs[0] || null
    },
    ['vehicle-by-slug', slug],
    { revalidate: 300, tags: [CACHE_TAGS.vehicles] },
  )
  return fetchBySlug()
})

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

  if (params.marca || params.categoria) {
    const { brands, categories } = await getInventoryFilterOptions()
    if (params.marca) {
      const brandDoc = brands.find((b) => b.slug === params.marca)
      if (!brandDoc) {
        return { docs: [], totalDocs: 0, totalPages: 1, page: 1 }
      }
      conditions.push({ brand: { equals: brandDoc.id } })
    }
    if (params.categoria) {
      const catDoc = categories.find((c) => c.slug === params.categoria)
      if (!catDoc) {
        return { docs: [], totalDocs: 0, totalPages: 1, page: 1 }
      }
      conditions.push({ category: { equals: catDoc.id } })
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

  const rate = usdToGtqRate > 0 ? usdToGtqRate : 7.75
  const filterCurrency: CurrencyCode = params.monedaFiltro || 'USD'

  if (params.precioMin && params.precioMin > 0) {
    const minUsd =
      filterCurrency === 'USD' ? params.precioMin : params.precioMin / rate
    const minGtq =
      filterCurrency === 'GTQ' ? params.precioMin : params.precioMin * rate
    conditions.push({
      or: [
        { and: [{ currency: { equals: 'USD' } }, { priceAmount: { greater_than_equal: minUsd } }] },
        { and: [{ currency: { equals: 'GTQ' } }, { priceAmount: { greater_than_equal: minGtq } }] },
      ],
    })
  }

  if (params.precioMax && params.precioMax > 0) {
    const maxUsd =
      filterCurrency === 'USD' ? params.precioMax : params.precioMax / rate
    const maxGtq =
      filterCurrency === 'GTQ' ? params.precioMax : params.precioMax * rate
    conditions.push({
      or: [
        { and: [{ currency: { equals: 'USD' } }, { priceAmount: { less_than_equal: maxUsd } }] },
        { and: [{ currency: { equals: 'GTQ' } }, { priceAmount: { less_than_equal: maxGtq } }] },
      ],
    })
  }

  const where: Where = conditions.length > 0 ? { and: conditions } : {}
  const orden = params.orden || 'recientes'
  const limit = params.limit || 12
  const requestedPage = Math.max(1, params.page || 1)

  if (orden === 'precio_asc' || orden === 'precio_desc') {
    const allMatched = await payload.find({
      collection: 'vehicles',
      where,
      depth: 1,
      limit: 500,
      sort: '-createdAt',
      select: VEHICLE_CARD_SELECT,
    })

    const sortedDocs = [...allMatched.docs].sort((a, b) => {
      const priceA = convertPrice(
        Number(a.priceAmount || 0),
        (a.currency as CurrencyCode) || 'USD',
        'USD',
        rate,
      )
      const priceB = convertPrice(
        Number(b.priceAmount || 0),
        (b.currency as CurrencyCode) || 'USD',
        'USD',
        rate,
      )
      return orden === 'precio_asc' ? priceA - priceB : priceB - priceA
    })

    const totalDocs = sortedDocs.length
    const totalPages = Math.max(1, Math.ceil(totalDocs / limit))
    const page = Math.min(totalPages, requestedPage)
    const start = (page - 1) * limit

    return {
      docs: sortedDocs.slice(start, start + limit),
      totalDocs,
      totalPages,
      page,
    }
  }

  const dbSort =
    orden === 'anio_desc'
      ? '-year'
      : orden === 'km_asc'
        ? 'mileageKm'
        : '-createdAt'

  const paged = await payload.find({
    collection: 'vehicles',
    where,
    depth: 1,
    limit,
    page: requestedPage,
    sort: dbSort,
    select: VEHICLE_CARD_SELECT,
  })

  const totalPages = Math.max(1, paged.totalPages || 1)
  if (requestedPage > totalPages && paged.totalDocs > 0) {
    const clamped = await payload.find({
      collection: 'vehicles',
      where,
      depth: 1,
      limit,
      page: totalPages,
      sort: dbSort,
      select: VEHICLE_CARD_SELECT,
    })
    return {
      docs: clamped.docs,
      totalDocs: clamped.totalDocs,
      totalPages,
      page: totalPages,
    }
  }

  return {
    docs: paged.docs,
    totalDocs: paged.totalDocs,
    totalPages,
    page: paged.page || requestedPage,
  }
}
