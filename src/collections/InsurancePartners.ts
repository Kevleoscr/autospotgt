import type { CollectionConfig } from 'payload'
import { isStaff } from './Users'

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
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  fields: [
    { name: 'name', label: 'Nombre de la aseguradora', type: 'text', required: true },
    { name: 'description', label: 'Cobertura / Descripción', type: 'textarea' },
    { name: 'sortOrder', label: 'Orden', type: 'number', defaultValue: 10 },
    { name: 'active', label: 'Activa', type: 'checkbox', defaultValue: true },
  ],
}
