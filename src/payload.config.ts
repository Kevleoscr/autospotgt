import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { es } from '@payloadcms/translations/languages/es'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Brands } from './collections/Brands'
import { VehicleCategories } from './collections/VehicleCategories'
import { Vehicles } from './collections/Vehicles'
import { Leads } from './collections/Leads'
import { LeadMedia } from './collections/LeadMedia'
import { FinancingPartners } from './collections/FinancingPartners'
import { InsurancePartners } from './collections/InsurancePartners'

import { SiteSettings } from './globals/SiteSettings'
import { HomePage } from './globals/HomePage'
import { ServicesContent } from './globals/ServicesContent'
import { runSeedIfEmpty } from './seed'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const payloadSecret = process.env.PAYLOAD_SECRET || ''
const isRuntimeProduction =
  process.env.NODE_ENV === 'production' &&
  process.env.NEXT_PHASE !== 'phase-production-build'
const isWeakSecret =
  payloadSecret.length < 32 ||
  payloadSecret.includes('change_in_prod') ||
  payloadSecret.includes('change_me')

if (isRuntimeProduction && isWeakSecret) {
  if (process.env.AUTO_SEED !== 'true') {
    throw new Error(
      'PAYLOAD_SECRET inseguro o ausente en producción (mínimo 32 caracteres aleatorios).',
    )
  }
  console.warn(
    '[AutoSpot Security] PAYLOAD_SECRET de demostración detectado. Cámbialo por un secreto aleatorio antes de cargar datos reales.',
  )
}

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' | Auto Spot GT Admin',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: 'es',
  },
  collections: [
    Vehicles,
    Brands,
    VehicleCategories,
    Leads,
    LeadMedia,
    FinancingPartners,
    InsurancePartners,
    Media,
    Users,
  ],
  globals: [SiteSettings, HomePage, ServicesContent],
  editor: lexicalEditor(),
  secret: payloadSecret || 'autospot_dev_fallback_secret_change_me',
  graphQL: {
    disable: true,
    disablePlaygroundInProduction: true,
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
    prodMigrations: migrations,
    push: process.env.PAYLOAD_DB_PUSH !== 'false',
  }),
  sharp,
  onInit: async (payload) => {
    if (
      process.env.AUTO_SEED === 'true' &&
      process.env.NEXT_PHASE !== 'phase-production-build'
    ) {
      try {
        await runSeedIfEmpty(payload)
      } catch (err) {
        payload.logger.error({ err }, 'Error ejecutando auto-seed inicial')
      }
    }
  },
})
