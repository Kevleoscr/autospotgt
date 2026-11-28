import type { CollectionConfig } from 'payload'
import { canManageLeads, isAdmin } from './Users'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: {
    singular: 'Prospecto / Lead',
    plural: 'Prospectos (Leads)',
  },
  admin: {
    useAsTitle: 'fullName',
    group: 'Comercial',
    defaultColumns: ['fullName', 'leadType', 'phone', 'status', 'createdAt'],
  },
  access: {
    read: canManageLeads,
    create: () => false, // Creación exclusiva vía /api/leads con validación Zod y rate limiting
    update: canManageLeads,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return
        const webhookUrl = process.env.LEADS_WEBHOOK_URL?.trim()
        if (!webhookUrl || !webhookUrl.startsWith('https://')) return
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: doc.id,
              leadType: doc.leadType,
              fullName: doc.fullName,
              email: doc.email,
              phone: doc.phone,
              sourcePath: doc.sourcePath,
              createdAt: doc.createdAt,
            }),
            signal: AbortSignal.timeout(5000),
          })
        } catch (err) {
          req.payload.logger.warn({ err }, 'No se pudo enviar notificación webhook del lead')
        }
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'leadType',
          label: 'Tipo de solicitud',
          type: 'select',
          required: true,
          options: [
            { label: 'Consulta de Vehículo', value: 'consulta_vehiculo' },
            { label: 'Financiamiento', value: 'financiamiento' },
            { label: 'Cotización de Seguro', value: 'seguro' },
            { label: 'Vender Vehículo', value: 'vender_vehiculo' },
            { label: 'Talleres Rodas', value: 'taller' },
            { label: 'Repuestos', value: 'repuestos' },
            { label: 'Contacto General', value: 'contacto' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'status',
          label: 'Estado de seguimiento',
          type: 'select',
          required: true,
          defaultValue: 'nuevo',
          options: [
            { label: 'Nuevo', value: 'nuevo' },
            { label: 'Contactado', value: 'contactado' },
            { label: 'En proceso', value: 'en_proceso' },
            { label: 'Cerrado', value: 'cerrado' },
            { label: 'Descartado', value: 'descartado' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'fullName', label: 'Nombre completo', type: 'text', required: true, admin: { width: '40%' } },
        { name: 'email', label: 'Correo electrónico', type: 'email', required: true, admin: { width: '30%' } },
        { name: 'phone', label: 'Teléfono / WhatsApp', type: 'text', required: true, admin: { width: '30%' } },
      ],
    },
    {
      name: 'vehicle',
      label: 'Vehículo de interés',
      type: 'relationship',
      relationTo: 'vehicles',
    },
    {
      name: 'message',
      label: 'Mensaje / Comentarios',
      type: 'textarea',
    },
    {
      type: 'collapsible',
      label: 'Datos del vehículo (Seguros / Vender)',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'vehicleBrand', label: 'Marca', type: 'text', admin: { width: '33%' } },
            { name: 'vehicleModel', label: 'Modelo', type: 'text', admin: { width: '33%' } },
            { name: 'vehicleYear', label: 'Año', type: 'number', admin: { width: '34%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'vehicleMileage', label: 'Kilometraje', type: 'number', admin: { width: '25%' } },
            { name: 'vehiclePlate', label: 'Matrícula / Placa', type: 'text', admin: { width: '25%' } },
            { name: 'vehicleTransmission', label: 'Transmisión', type: 'text', admin: { width: '25%' } },
            { name: 'vehicleOrigin', label: 'Procedencia', type: 'text', admin: { width: '25%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'expectedPrice', label: 'Precio esperado', type: 'number', admin: { width: '50%' } },
            {
              name: 'expectedCurrency',
              label: 'Moneda esperada',
              type: 'select',
              options: [
                { label: 'USD ($)', value: 'USD' },
                { label: 'GTQ (Q)', value: 'GTQ' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Datos de Financiamiento',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'applicantType', label: 'Tipo de solicitante', type: 'text', admin: { width: '50%' } },
            { name: 'preferredPartner', label: 'Entidad preferida', type: 'text', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'desiredDownPayment', label: 'Enganche (%)', type: 'number', admin: { width: '50%' } },
            { name: 'desiredTermMonths', label: 'Plazo (meses)', type: 'number', admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      name: 'photos',
      label: 'Fotografías adjuntas',
      type: 'array',
      fields: [
        {
          name: 'image',
          label: 'Imagen',
          type: 'upload',
          relationTo: 'lead-media',
          required: true,
        },
      ],
    },
    {
      name: 'sourcePath',
      label: 'Página de origen',
      type: 'text',
      admin: { readOnly: true },
    },
    {
      name: 'notes',
      label: 'Notas internas del asesor',
      type: 'textarea',
    },
  ],
}
