export const STATUS_LABELS: Record<string, { label: string; tone: string }> = {
  nuevo_ingreso: { label: 'Nuevo Ingreso', tone: 'bg-autospot text-obsidian' },
  disponible: { label: 'Disponible', tone: 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30' },
  reservado: { label: 'Reservado', tone: 'bg-amber-500/20 text-amber-800 border border-amber-500/40' },
  vendido: { label: 'Vendido', tone: 'bg-zinc-900 text-white' },
}

export const TRANSMISSION_LABELS: Record<string, string> = {
  automatica: 'Automática',
  mecanica: 'Mecánica',
  tiptronic: 'Tiptronic',
  cvt: 'CVT',
  doble_embrague: 'Doble Embrague (PDK/DSG)',
}

export const FUEL_LABELS: Record<string, string> = {
  gasolina: 'Gasolina',
  diesel: 'Diésel',
  hibrido: 'Híbrido',
  electrico: 'Eléctrico',
}

export const DRIVETRAIN_LABELS: Record<string, string> = {
  awd: 'AWD',
  '4x4': '4x4',
  '4x2': '4x2',
  fwd: 'FWD (Delantera)',
  rwd: 'RWD (Trasera)',
}

export const ORIGIN_LABELS: Record<string, string> = {
  agencia: 'De Agencia (GT)',
  rodado: 'Rodado (Importado)',
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = (phoneDigits || '50237690020').replace(/\D/g, '')
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`
}
