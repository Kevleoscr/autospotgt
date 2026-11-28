import type { GlobalConfig } from 'payload'
import { canManageCatalog } from '../collections/Users'
import { CACHE_TAGS, safeRevalidateTag } from '../lib/cache'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Página de Inicio',
  admin: {
    group: 'Contenido',
  },
  access: {
    read: () => true,
    update: canManageCatalog,
  },
  hooks: {
    afterChange: [
      () => {
        safeRevalidateTag(CACHE_TAGS.homePage)
      },
    ],
  },
  fields: [
    {
      name: 'heroYearsBadge',
      label: 'Distintivo del Hero',
      type: 'text',
      defaultValue: 'MÁS DE 50 AÑOS DE TRAYECTORIA',
    },
    {
      name: 'heroHeadline',
      label: 'Titular principal del Hero',
      type: 'text',
      defaultValue: 'Vehículos certificados con respaldo, financiamiento y garantía real.',
    },
    {
      name: 'heroSubheadline',
      label: 'Subtítulo del Hero',
      type: 'textarea',
      defaultValue:
        'Explora nuestro inventario seleccionado en Ciudad de Guatemala. Compra segura, avalúo sin costo y asesoría personalizada en USD o Quetzales.',
    },
    {
      name: 'heroImage',
      label: 'Imagen de fondo del Hero',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'aboutTitle',
      label: 'Título Sobre Nosotros',
      type: 'text',
      defaultValue: 'Más de cinco décadas conectando a Guatemala con vehículos excepcionales',
    },
    {
      name: 'aboutText',
      label: 'Texto Sobre Nosotros',
      type: 'textarea',
      defaultValue:
        'Auto Spot es una empresa familiar guatemalteca con más de 50 años de trayectoria en la importación, certificación y comercialización de vehículos de alta calidad. Cada unidad pasa por una inspección rigurosa en Talleres Rodas y cuenta con acompañamiento integral en financiamiento, seguros y traspaso.',
    },
    {
      name: 'sellBannerTitle',
      label: 'Título Banner Vender Vehículo',
      type: 'text',
      defaultValue: '¿Quieres vender tu vehículo sin complicaciones?',
    },
    {
      name: 'sellBannerSubtitle',
      label: 'Subtítulo Banner Vender Vehículo',
      type: 'text',
      defaultValue: 'Vende seguro, fácil, rápido y al contado — con inspección y avalúo gratis.',
    },
    {
      name: 'valueProps',
      label: 'Pilares de Confianza (¿Por qué elegirnos?)',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'title', label: 'Título', type: 'text', required: true },
        { name: 'description', label: 'Descripción', type: 'textarea', required: true },
        {
          name: 'icon',
          label: 'Ícono',
          type: 'select',
          defaultValue: 'shield',
          options: [
            { label: 'Escudo (Certificación)', value: 'shield' },
            { label: 'Garantía (Check)', value: 'award' },
            { label: 'Tasa (Porcentaje)', value: 'percent' },
            { label: 'Financiamiento (Banco)', value: 'landmark' },
            { label: 'Traspaso (Documento)', value: 'file-check' },
            { label: 'Pago rápido (Rayo)', value: 'zap' },
          ],
        },
      ],
    },
  ],
}
