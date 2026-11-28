import type { CollectionConfig } from 'payload'
import { canManageLeads, isAdmin } from './Users'

export const LeadMedia: CollectionConfig = {
  slug: 'lead-media',
  labels: {
    singular: 'Adjunto de prospecto',
    plural: 'Adjuntos de prospectos',
  },
  admin: {
    group: 'Comercial',
  },
  access: {
    read: canManageLeads,
    create: () => false,
    update: canManageLeads,
    delete: isAdmin,
  },
  upload: {
    staticDir: 'private-media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    adminThumbnail: 'thumbnail',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Descripción',
      type: 'text',
      required: true,
    },
  ],
}
