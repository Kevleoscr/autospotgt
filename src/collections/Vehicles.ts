import type { CollectionConfig } from 'payload'
import { canManageCatalog } from './Users'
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

export const Vehicles: CollectionConfig = {
  slug: 'vehicles',
  labels: {
    singular: 'Vehículo',
    plural: 'Vehículos',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Catálogo',
    defaultColumns: ['title', 'brand', 'year', 'priceAmount', 'currency', 'status', 'featured'],
  },
  access: {
    read: () => true,
    create: canManageCatalog,
    update: canManageCatalog,
    delete: canManageCatalog,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && data.title) {
          const base = toSlug(data.title)
          data.slug = data.year ? `${base}-${data.year}` : base
        }
        return data
      },
    ],
    afterChange: [
      () => {
        safeRevalidateTag(CACHE_TAGS.vehicles)
      },
    ],
    afterDelete: [
      () => {
        safeRevalidateTag(CACHE_TAGS.vehicles)
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          label: 'Título del vehículo',
          type: 'text',
          required: true,
          admin: { width: '55%' },
        },
        {
          name: 'slug',
          label: 'Slug URL',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: {
            width: '45%',
            description: 'Se genera automáticamente si se deja vacío.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          label: 'Estado',
          type: 'select',
          required: true,
          defaultValue: 'disponible',
          index: true,
          options: [
            { label: 'Disponible', value: 'disponible' },
            { label: 'Nuevo Ingreso', value: 'nuevo_ingreso' },
            { label: 'Reservado', value: 'reservado' },
            { label: 'Vendido', value: 'vendido' },
          ],
          admin: { width: '34%' },
        },
        {
          name: 'featured',
          label: 'Destacado en Inicio',
          type: 'checkbox',
          defaultValue: false,
          admin: { width: '33%', style: { alignSelf: 'flex-end', paddingBottom: '8px' } },
        },
        {
          name: 'spotCertified',
          label: 'Auto Spot Certified',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '33%', style: { alignSelf: 'flex-end', paddingBottom: '8px' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'brand',
          label: 'Marca',
          type: 'relationship',
          relationTo: 'brands',
          required: true,
          index: true,
          admin: { width: '50%' },
        },
        {
          name: 'category',
          label: 'Categoría',
          type: 'relationship',
          relationTo: 'vehicle-categories',
          required: true,
          index: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'priceAmount',
          label: 'Precio (numérico)',
          type: 'number',
          required: true,
          min: 1,
          index: true,
          admin: { width: '35%' },
        },
        {
          name: 'currency',
          label: 'Moneda base',
          type: 'select',
          required: true,
          defaultValue: 'USD',
          options: [
            { label: 'Dólares (USD $)', value: 'USD' },
            { label: 'Quetzales (GTQ Q)', value: 'GTQ' },
          ],
          admin: { width: '25%' },
        },
        {
          name: 'priceNote',
          label: 'Nota de precio',
          type: 'text',
          admin: { width: '40%', placeholder: 'Ej. Negociable / Incluye traspaso' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'acceptsTradeIn',
          label: 'Acepta vehículo como parte de pago',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'financingAvailable',
          label: 'Aplica a financiamiento',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'year',
          label: 'Año',
          type: 'number',
          required: true,
          min: 1950,
          max: 2030,
          index: true,
          admin: { width: '25%' },
        },
        {
          name: 'mileageKm',
          label: 'Kilometraje (Km)',
          type: 'number',
          required: true,
          min: 0,
          max: 1000000,
          index: true,
          admin: { width: '25%' },
        },
        {
          name: 'transmission',
          label: 'Transmisión',
          type: 'select',
          required: true,
          defaultValue: 'automatica',
          options: [
            { label: 'Automática', value: 'automatica' },
            { label: 'Mecánica', value: 'mecanica' },
            { label: 'Tiptronic', value: 'tiptronic' },
            { label: 'CVT', value: 'cvt' },
            { label: 'Doble Embrague (PDK/DSG)', value: 'doble_embrague' },
          ],
          admin: { width: '25%' },
        },
        {
          name: 'fuelType',
          label: 'Combustible',
          type: 'select',
          required: true,
          defaultValue: 'gasolina',
          options: [
            { label: 'Gasolina', value: 'gasolina' },
            { label: 'Diésel', value: 'diesel' },
            { label: 'Híbrido', value: 'hibrido' },
            { label: 'Eléctrico', value: 'electrico' },
          ],
          admin: { width: '25%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'drivetrain',
          label: 'Tracción',
          type: 'select',
          defaultValue: 'awd',
          options: [
            { label: 'AWD (Tracción integral)', value: 'awd' },
            { label: '4x4', value: '4x4' },
            { label: '4x2', value: '4x2' },
            { label: 'FWD (Delantera)', value: 'fwd' },
            { label: 'RWD (Trasera)', value: 'rwd' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'origin',
          label: 'Procedencia',
          type: 'select',
          defaultValue: 'agencia',
          options: [
            { label: 'Agencia (Guatemala)', value: 'agencia' },
            { label: 'Rodado (Importado)', value: 'rodado' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'stockCode',
          label: 'Código de inventario',
          type: 'text',
          admin: { width: '34%', placeholder: 'Ej. AS-2026-001' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'engine',
          label: 'Motor',
          type: 'text',
          admin: { width: '34%', placeholder: 'Ej. 3.0L Turbo 6 Cilindros' },
        },
        {
          name: 'horsepower',
          label: 'Potencia',
          type: 'text',
          admin: { width: '33%', placeholder: 'Ej. 393 HP' },
        },
        {
          name: 'wheels',
          label: 'Aros',
          type: 'text',
          admin: { width: '33%', placeholder: 'Ej. R20 Aleación' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'exteriorColor',
          label: 'Color exterior',
          type: 'text',
          admin: { width: '50%' },
        },
        {
          name: 'interiorColor',
          label: 'Color interior',
          type: 'text',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'isArmored',
          label: 'Vehículo blindado',
          type: 'checkbox',
          defaultValue: false,
          admin: { width: '40%', style: { alignSelf: 'flex-end', paddingBottom: '8px' } },
        },
        {
          name: 'armorLevel',
          label: 'Nivel de blindaje',
          type: 'text',
          admin: {
            width: '60%',
            condition: (_, siblingData) => Boolean(siblingData?.isArmored),
            placeholder: 'Ej. Nivel IIIA completo',
          },
        },
      ],
    },
    {
      name: 'primaryImage',
      label: 'Fotografía principal',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'gallery',
      label: 'Galería de fotografías',
      type: 'array',
      fields: [
        {
          name: 'image',
          label: 'Imagen',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          label: 'Descripción corta',
          type: 'text',
        },
      ],
    },
    {
      name: 'description',
      label: 'Descripción comercial',
      type: 'textarea',
    },
    {
      name: 'highlights',
      label: 'Equipamiento destacado',
      type: 'array',
      fields: [
        {
          name: 'label',
          label: 'Característica',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
}
