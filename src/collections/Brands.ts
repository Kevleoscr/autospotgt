import type { CollectionConfig } from 'payload'
import { isStaff } from './Users'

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
    create: isStaff,
    update: isStaff,
    delete: isStaff,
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
