import type { GlobalConfig } from 'payload'
import { isAdmin } from '../collections/Users'
import { CACHE_TAGS, safeRevalidateTag } from '../lib/cache'
import { isSafeHref, isValidHexColor } from '../lib/security'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Configuración del Sitio',
  admin: {
    group: 'Configuración',
  },
  access: {
    read: () => true,
    update: isAdmin,
  },
  hooks: {
    afterChange: [
      () => {
        safeRevalidateTag(CACHE_TAGS.siteSettings)
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identidad y Marca',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'siteName',
                  label: 'Nombre comercial',
                  type: 'text',
                  required: true,
                  defaultValue: 'Auto Spot GT',
                  admin: { width: '50%' },
                },
                {
                  name: 'brandSubtitle',
                  label: 'Distintivo secundario',
                  type: 'text',
                  defaultValue: '502',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'tagline',
              label: 'Eslogan principal',
              type: 'text',
              defaultValue: 'Más de 50 años ofreciendo vehículos certificados y servicios de alta calidad.',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'announcementText',
                  label: 'Texto de barra superior',
                  type: 'text',
                  defaultValue: '¡Inspección y avalúo gratis al vender tu vehículo con nosotros!',
                  admin: { width: '60%' },
                },
                {
                  name: 'announcementLink',
                  label: 'Enlace de barra superior',
                  type: 'text',
                  defaultValue: '/vender-vehiculo',
                  validate: (val: unknown) =>
                    !val || isSafeHref(val, { allowRelative: true })
                      ? true
                      : 'Ingresa una ruta relativa (/...) o URL https:// válida.',
                  admin: { width: '40%' },
                },
              ],
            },
            {
              name: 'accentColor',
              label: 'Color de acento (HEX)',
              type: 'text',
              defaultValue: '#FFCC00',
              validate: (val: unknown) =>
                !val || isValidHexColor(val)
                  ? true
                  : 'Ingresa un color HEX válido de 6 dígitos (ej. #FFCC00).',
              admin: {
                description: 'Color principal de marca (por defecto Amarillo Auto Spot #FFCC00).',
              },
            },
          ],
        },
        {
          label: 'Monedas y Financiamiento',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'usdToGtqRate',
                  label: 'Tipo de cambio referencial (1 USD = Q)',
                  type: 'number',
                  required: true,
                  defaultValue: 7.75,
                  min: 1,
                  admin: {
                    width: '50%',
                    description: 'Usado para conversión instantánea USD ↔ GTQ en catálogo, fichas y calculadora.',
                  },
                },
                {
                  name: 'defaultDisplayCurrency',
                  label: 'Modo de moneda por defecto',
                  type: 'select',
                  required: true,
                  defaultValue: 'original',
                  options: [
                    { label: 'Moneda original de cada vehículo', value: 'original' },
                    { label: 'Mostrar todo en USD ($)', value: 'USD' },
                    { label: 'Mostrar todo en GTQ (Q)', value: 'GTQ' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'defaultInterestRate',
                  label: 'Tasa de interés anual por defecto (%)',
                  type: 'number',
                  required: true,
                  defaultValue: 11.5,
                  admin: { width: '50%' },
                },
                {
                  name: 'defaultDownPaymentPercent',
                  label: 'Enganche sugerido (%)',
                  type: 'number',
                  required: true,
                  defaultValue: 20,
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Contacto y Redes',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'phoneMain',
                  label: 'Teléfono principal',
                  type: 'text',
                  defaultValue: '(+502) 2270-0029',
                  admin: { width: '34%' },
                },
                {
                  name: 'phoneParts',
                  label: 'Teléfono Repuestos',
                  type: 'text',
                  defaultValue: '(+502) 5528-5850',
                  admin: { width: '33%' },
                },
                {
                  name: 'whatsappNumber',
                  label: 'WhatsApp (solo dígitos con código país)',
                  type: 'text',
                  defaultValue: '50237690020',
                  admin: { width: '33%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  label: 'Correo unificado',
                  type: 'email',
                  defaultValue: 'info@autospotgt.com',
                  admin: { width: '50%' },
                },
                {
                  name: 'address',
                  label: 'Dirección física',
                  type: 'text',
                  defaultValue: '15 av. 5-51 zona 13, Ciudad de Guatemala',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'hoursWeekdays',
                  label: 'Horario Lunes a Viernes',
                  type: 'text',
                  defaultValue: 'Lunes a Viernes: 8:00am - 6:00pm',
                  admin: { width: '50%' },
                },
                {
                  name: 'hoursSaturday',
                  label: 'Horario Sábado',
                  type: 'text',
                  defaultValue: 'Sábados: 8:00am - 4:00pm',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'facebookUrl',
                  label: 'URL Facebook',
                  type: 'text',
                  defaultValue: 'https://www.facebook.com/profile.php?id=100086472571463',
                  validate: (val: unknown) =>
                    !val || isSafeHref(val, { allowRelative: false })
                      ? true
                      : 'La URL debe iniciar con https://',
                  admin: { width: '50%' },
                },
                {
                  name: 'instagramUrl',
                  label: 'URL Instagram',
                  type: 'text',
                  defaultValue: 'https://www.instagram.com/autospot.gt/',
                  validate: (val: unknown) =>
                    !val || isSafeHref(val, { allowRelative: false })
                      ? true
                      : 'La URL debe iniciar con https://',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'googleMapsQueryShowroom',
                  label: 'Búsqueda Google Maps (Showroom)',
                  type: 'text',
                  defaultValue: '15 Avenida 5-51 Zona 13, Ciudad de Guatemala',
                  admin: { width: '50%' },
                },
                {
                  name: 'googleMapsQueryWorkshop',
                  label: 'Búsqueda Google Maps (Talleres Rodas)',
                  type: 'text',
                  defaultValue: 'Talleres Rodas, Ciudad de Guatemala',
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
