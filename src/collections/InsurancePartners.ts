import type { CollectionConfig } from 'payload'
import { isAdmin } from './Users'
import { CACHE_TAGS, safeRevalidateTag } from '../lib/cache'

export const InsurancePartners: CollectionConfig = {
  slug: 'insurance-partners',
  labels: {
    singular: 'Aseguradora',
    plural: 'Aseguradoras Aliadas',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Servicios y Alianzas',
    defaultColumns: ['name', 'sortOrder', 'active'],
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      () => {
        safeRevalidateTag(CACHE_TAGS.insurancePartners)
      },
    ],
    afterDelete: [
      () => {
        safeRevalidateTag(CACHE_TAGS.insurancePartners)
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Nombre de la aseguradora', type: 'text', required: true },
    { name: 'description', label: 'Cobertura / Descripción', type: 'textarea' },
    { name: 'sortOrder', label: 'Orden', type: 'number', defaultValue: 10 },
    { name: 'active', label: 'Activa', type: 'checkbox', defaultValue: true },
  ],
}
