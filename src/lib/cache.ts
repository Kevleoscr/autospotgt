import { revalidateTag } from 'next/cache'

export const CACHE_TAGS = {
  siteSettings: 'site-settings',
  homePage: 'home-page',
  servicesContent: 'services-content',
  vehicles: 'vehicles',
  taxonomy: 'taxonomy',
  financingPartners: 'financing-partners',
  insurancePartners: 'insurance-partners',
} as const

export function safeRevalidateTag(tag: string): void {
  try {
    revalidateTag(tag)
  } catch {
    // Ignorar cuando Payload se inicializa fuera de un ciclo de request (CLI seed / onInit)
  }
}
