import type { GlobalConfig } from 'payload'
import { isAdmin } from '../collections/Users'
import { CACHE_TAGS, safeRevalidateTag } from '../lib/cache'
import { isSafeHref } from '../lib/security'

export const ServicesContent: GlobalConfig = {
  slug: 'services-content',
  label: 'Talleres, Repuestos y Servicios',
  admin: {
    group: 'Contenido',
  },
  access: {
    read: () => true,
    update: isAdmin,
  },
  hooks: {
    afterChange: [
      () => {
        safeRevalidateTag(CACHE_TAGS.servicesContent)
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Talleres Rodas',
          fields: [
            {
              name: 'mission',
              label: 'Misión',
              type: 'textarea',
              defaultValue:
                'Brindar servicios de mecánica, enderezado, pintura y estética automotriz con estándares de agencia, diagnósticos transparentes y cumplimiento estricto en tiempos de entrega.',
            },
            {
              name: 'vision',
              label: 'Visión',
              type: 'textarea',
              defaultValue:
                'Consolidarnos como el centro integral de mantenimiento y detallado automotriz más confiable de Guatemala para vehículos de gama media, alta y blindados.',
            },
            {
              name: 'workshopAddress',
              label: 'Dirección del taller',
              type: 'text',
              defaultValue: '15 av. 5-51 zona 13, Ciudad de Guatemala',
            },
            {
              name: 'workshopPhone',
              label: 'Teléfono del taller',
              type: 'text',
              defaultValue: '(+502) 2270-0029',
            },
            {
              name: 'workshopServices',
              label: 'Servicios del Taller',
              type: 'array',
              fields: [
                { name: 'title', label: 'Servicio', type: 'text', required: true },
                { name: 'description', label: 'Descripción', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Repuestos (InParts)',
          fields: [
            {
              name: 'partsHeadline',
              label: 'Titular Repuestos',
              type: 'text',
              defaultValue: 'Repuestos originales, OEM e importación directa desde EE. UU. y Europa',
            },
            {
              name: 'partsDescription',
              label: 'Descripción Repuestos',
              type: 'textarea',
              defaultValue:
                'A través de nuestra división especializada InParts, gestionamos repuestos locales e importados para vehículos americanos, europeos y asiáticos, incluyendo opciones OEM y alternativas certificadas 3A.',
            },
            {
              name: 'partsPhone',
              label: 'Teléfono directo Repuestos',
              type: 'text',
              defaultValue: '(+502) 5528-5850',
            },
            {
              name: 'partsEmail',
              label: 'Correo Repuestos',
              type: 'email',
              defaultValue: 'info@autospotgt.com',
            },
            {
              name: 'partsHighlights',
              label: 'Ventajas de Repuestos',
              type: 'array',
              fields: [
                { name: 'title', label: 'Título', type: 'text', required: true },
                { name: 'description', label: 'Detalle', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Servicios Generales',
          fields: [
            {
              name: 'servicesList',
              label: 'Tarjetas de Servicios',
              type: 'array',
              fields: [
                { name: 'badge', label: 'Etiqueta', type: 'text' },
                { name: 'title', label: 'Título', type: 'text', required: true },
                { name: 'description', label: 'Descripción', type: 'textarea', required: true },
                { name: 'ctaLabel', label: 'Texto del botón', type: 'text', required: true },
                {
                  name: 'ctaHref',
                  label: 'Ruta destino',
                  type: 'text',
                  required: true,
                  validate: (val: unknown) =>
                    isSafeHref(val, { allowRelative: true })
                      ? true
                      : 'Ingresa una ruta relativa (/...) o URL https:// válida.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
