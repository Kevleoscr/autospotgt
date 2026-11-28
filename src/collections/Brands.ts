import type { CollectionConfig } from 'payload'
import { canManageCatalog, isAdmin } from './Users'
import { CACHE_TAGS, safeRevalidateTag } from '../lib/cache'

function toSlug(val: string): string {
  return val
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const Brands: CollectionConfig = {
  slug: 'brands',
  labels: {
    singular: 'Marca',
    plural: 'Marcas',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Catálogo',
    defaultColumns: ['name', 'slug', 'featuredInCarousel', 'sortOrder'],
  },
  access: {
    read: () => true,
    create: canManageCatalog,
    update: canManageCatalog,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && data.name) {
          data.slug = toSlug(data.name)
        }
        return data
      },
    ],
    afterChange: [
      () => {
        safeRevalidateTag(CACHE_TAGS.taxonomy)
        safeRevalidateTag(CACHE_TAGS.vehicles)
      },
    ],
    afterDelete: [
      () => {
        safeRevalidateTag(CACHE_TAGS.taxonomy)
        safeRevalidateTag(CACHE_TAGS.vehicles)
      },
    ],
  },
  fields: [
    {
      name: 'name',
      label: 'Nombre de la marca',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'slug',
      label: 'Slug URL',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'logo',
      label: 'Logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'featuredInCarousel',
      label: 'Mostrar en carrusel de inicio',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'sortOrder',
      label: 'Orden',
      type: 'number',
      defaultValue: 10,
    },
  ],
}
