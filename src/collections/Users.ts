import type { Access, CollectionConfig } from 'payload'

export const isAdmin: Access = ({ req: { user } }) => {
  return Boolean(user && user.role === 'admin')
}

export const isStaff: Access = ({ req: { user } }) => {
  return Boolean(user && ['admin', 'inventory', 'sales'].includes(user.role))
}

export const canManageCatalog: Access = ({ req: { user } }) => {
  return Boolean(user && ['admin', 'inventory'].includes(user.role))
}

export const canManageLeads: Access = ({ req: { user } }) => {
  return Boolean(user && ['admin', 'sales'].includes(user.role))
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Usuario',
    plural: 'Usuarios',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Administración',
    defaultColumns: ['name', 'email', 'role'],
  },
  auth: {
    tokenExpiration: 7200,
    maxLoginAttempts: 5,
    lockTime: 600 * 1000,
  },
  access: {
    read: ({ req: { user }, id }) => {
      if (!user) return false
      if (user.role === 'admin') return true
      return user.id === id
    },
    create: isAdmin,
    update: ({ req: { user }, id }) => {
      if (!user) return false
      if (user.role === 'admin') return true
      return user.id === id
    },
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      label: 'Nombre completo',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      label: 'Rol',
      type: 'select',
      required: true,
      defaultValue: 'sales',
      options: [
        { label: 'Super Admin', value: 'admin' },
        { label: 'Gestor de Inventario', value: 'inventory' },
        { label: 'Asesor Comercial', value: 'sales' },
      ],
      access: {
        update: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
      },
    },
    {
      name: 'phone',
      label: 'Teléfono',
      type: 'text',
    },
  ],
}
