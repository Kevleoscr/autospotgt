import { z } from 'zod'

export const LEAD_TYPES = [
  'consulta_vehiculo',
  'financiamiento',
  'seguro',
  'vender_vehiculo',
  'taller',
  'repuestos',
  'contacto',
] as const

export const leadSchema = z.object({
  leadType: z.enum(LEAD_TYPES),
  fullName: z
    .string()
    .trim()
    .min(2, 'Ingresa tu nombre completo (mínimo 2 caracteres).')
    .max(120, 'Nombre demasiado largo.'),
  email: z
    .string()
    .trim()
    .email('Ingresa un correo electrónico válido.')
    .max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Ingresa un teléfono o WhatsApp válido.')
    .max(30, 'Teléfono demasiado largo.'),
  message: z.string().trim().max(2000).optional(),
  vehicleId: z.string().trim().optional(),
  sourcePath: z.string().trim().max(200).optional(),
  website: z.string().max(0, 'Solicitud rechazada.').optional().default(''),

  // Campos de vehículo (Seguro / Vender)
  vehicleBrand: z.string().trim().max(80).optional(),
  vehicleModel: z.string().trim().max(80).optional(),
  vehicleYear: z.coerce.number().int().min(1950).max(2030).optional(),
  vehicleMileage: z.coerce.number().int().min(0).max(1500000).optional(),
  vehiclePlate: z.string().trim().max(30).optional(),
  vehicleTransmission: z.string().trim().max(40).optional(),
  vehicleOrigin: z.string().trim().max(40).optional(),
  expectedPrice: z.coerce.number().positive().max(10000000).optional(),
  expectedCurrency: z.enum(['USD', 'GTQ']).optional(),

  // Campos de financiamiento
  applicantType: z.string().trim().max(60).optional(),
  preferredPartner: z.string().trim().max(80).optional(),
  desiredDownPayment: z.coerce.number().min(0).max(90).optional(),
  desiredTermMonths: z.coerce.number().int().min(6).max(96).optional(),
})

export type LeadInput = z.infer<typeof leadSchema>
