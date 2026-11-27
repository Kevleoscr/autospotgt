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
import { FinancingPartners } from './collections/FinancingPartners'
import { InsurancePartners } from './collections/InsurancePartners'

import { SiteSettings } from './globals/SiteSettings'
import { HomePage } from './globals/HomePage'
import { ServicesContent } from './globals/ServicesContent'
import { runSeedIfEmpty } from './seed'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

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
    FinancingPartners,
    InsurancePartners,
    Media,
    Users,
  ],
  globals: [SiteSettings, HomePage, ServicesContent],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'autospot_dev_fallback_secret_change_me',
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
