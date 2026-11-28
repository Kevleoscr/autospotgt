import type { CollectionConfig } from 'payload'
import { isAdmin } from './Users'
import { CACHE_TAGS, safeRevalidateTag } from '../lib/cache'

export const FinancingPartners: CollectionConfig = {
  slug: 'financing-partners',
  labels: {
    singular: 'Entidad Financiera',
    plural: 'Entidades de Financiamiento',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Servicios y Alianzas',
    defaultColumns: ['name', 'subtitle', 'defaultAnnualRate', 'maxTermYears', 'active'],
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
        safeRevalidateTag(CACHE_TAGS.financingPartners)
      },
    ],
    afterDelete: [
      () => {
        safeRevalidateTag(CACHE_TAGS.financingPartners)
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Nombre de la entidad', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'slug', label: 'Slug', type: 'text', required: true, unique: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'subtitle', label: 'Subtítulo / Programa', type: 'text', admin: { width: '50%' } },
        { name: 'badgeText', label: 'Distintivo (ej. Visa en Cuotas)', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'defaultAnnualRate', label: 'Tasa anual referencial (%)', type: 'number', defaultValue: 11.5, admin: { width: '34%' } },
        { name: 'maxTermYears', label: 'Plazo máximo (años)', type: 'number', defaultValue: 6, admin: { width: '33%' } },
        { name: 'sortOrder', label: 'Orden', type: 'number', defaultValue: 10, admin: { width: '33%' } },
      ],
    },
    {
      name: 'active',
      label: 'Activo en el sitio',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'individualRequirements',
      label: 'Requisitos Persona Individual',
      type: 'array',
      fields: [{ name: 'item', label: 'Requisito', type: 'text', required: true }],
    },
    {
      name: 'businessRequirements',
      label: 'Requisitos Persona Jurídica',
      type: 'array',
      fields: [{ name: 'item', label: 'Requisito', type: 'text', required: true }],
    },
    {
      name: 'additionalRequirements',
      label: 'Requisitos Adicionales',
      type: 'array',
      fields: [{ name: 'item', label: 'Requisito', type: 'text', required: true }],
    },
    {
      name: 'benefits',
      label: 'Beneficios',
      type: 'array',
      fields: [{ name: 'item', label: 'Beneficio', type: 'text', required: true }],
    },
  ],
}
