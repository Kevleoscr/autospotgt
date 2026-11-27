'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2, Upload } from 'lucide-react'
import type { LeadInput } from '@/lib/validators/leads'

interface LeadFormProps {
  leadType: LeadInput['leadType']
  title?: string
  subtitle?: string
  submitLabel?: string
  vehicleId?: string
  vehicleTitle?: string
  financingPartners?: Array<{ name: string }>
  sourcePath?: string
}

export function LeadForm({
  leadType,
  title,
  subtitle,
  submitLabel = 'Enviar solicitud',
  vehicleId,
  vehicleTitle,
  financingPartners = [],
  sourcePath,
}: LeadFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState(
    vehicleTitle ? `Hola, estoy interesado en recibir más información sobre ${vehicleTitle}.` : '',
  )
  const [website, setWebsite] = useState('') // honeypot

  // Campos de vehículo para seguro / vender
  const [vehicleBrand, setVehicleBrand] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')
  const [vehicleYear, setVehicleYear] = useState('')
  const [vehicleMileage, setVehicleMileage] = useState('')
  const [vehiclePlate, setVehiclePlate] = useState('')
  const [vehicleTransmission, setVehicleTransmission] = useState('Automática')
  const [vehicleOrigin, setVehicleOrigin] = useState('Agencia')
  const [expectedPrice, setExpectedPrice] = useState('')
  const [expectedCurrency, setExpectedCurrency] = useState<'USD' | 'GTQ'>('GTQ')
  const [photos, setPhotos] = useState<File[]>([])

  // Campos de financiamiento
  const [applicantType, setApplicantType] = useState('Persona Individual')
  const [preferredPartner, setPreferredPartner] = useState(financingPartners[0]?.name || '')

  const showVehicleFields = leadType === 'seguro' || leadType === 'vender_vehiculo'
  const showSellFields = leadType === 'vender_vehiculo'
  const showFinancingFields = leadType === 'financiamiento'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      let res: Response

      if (showSellFields && photos.length > 0) {
        const fd = new FormData()
        fd.append('leadType', leadType)
        fd.append('fullName', fullName)
        fd.append('email', email)
        fd.append('phone', phone)
        fd.append('message', message)
        fd.append('website', website)
        if (sourcePath) fd.append('sourcePath', sourcePath)
        if (vehicleBrand) fd.append('vehicleBrand', vehicleBrand)
        if (vehicleModel) fd.append('vehicleModel', vehicleModel)
        if (vehicleYear) fd.append('vehicleYear', vehicleYear)
        if (vehicleMileage) fd.append('vehicleMileage', vehicleMileage)
        if (vehiclePlate) fd.append('vehiclePlate', vehiclePlate)
        if (vehicleTransmission) fd.append('vehicleTransmission', vehicleTransmission)
        if (vehicleOrigin) fd.append('vehicleOrigin', vehicleOrigin)
        if (expectedPrice) fd.append('expectedPrice', expectedPrice)
        fd.append('expectedCurrency', expectedCurrency)
        photos.forEach((f) => fd.append('photos', f))

        res = await fetch('/api/leads', { method: 'POST', body: fd })
      } else {
        res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadType,
            fullName,
            email,
            phone,
            message,
            website,
            vehicleId,
            sourcePath,
            ...(showVehicleFields
              ? {
                  vehicleBrand,
                  vehicleModel,
                  vehicleYear: vehicleYear || undefined,
                  vehicleMileage: vehicleMileage || undefined,
                  vehiclePlate,
                  vehicleTransmission,
                  vehicleOrigin,
                }
              : {}),
            ...(showSellFields
              ? {
                  expectedPrice: expectedPrice || undefined,
                  expectedCurrency,
                }
              : {}),
            ...(showFinancingFields
              ? {
                  applicantType,
                  preferredPartner,
                }
              : {}),
          }),
        })
      }

      const json = await res.json()
      if (!res.ok || !json.ok) {
        setError(json.error || 'No pudimos enviar tu solicitud. Revisa los datos.')
      } else {
        setSuccess(true)
      }
    } catch {
      setError('Error de conexión. Intenta nuevamente en unos segundos.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-2">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h4 className="font-display font-bold text-lg text-emerald-950">
          ¡Solicitud recibida con éxito!
        </h4>
        <p className="text-sm text-emerald-800">
          Un asesor de Auto Spot GT se pondrá en contacto contigo a la brevedad.
        </p>
        <button
          type="button"
          onClick={() => setSuccess(false)}
          className="mt-2 text-xs font-semibold text-emerald-700 underline"
        >
          Enviar otra consulta
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-sm space-y-4">
      {(title || subtitle) && (
        <div>
          {title && <h3 className="font-display font-bold text-xl text-obsidian">{title}</h3>}
          {subtitle && <p className="text-sm text-zinc-600 mt-1">{subtitle}</p>}
        </div>
      )}

      {/* Honeypot anti-bot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {showVehicleFields && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          <input
            type="text"
            required
            placeholder="Marca *"
            value={vehicleBrand}
            onChange={(e) => setVehicleBrand(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Modelo *"
            value={vehicleModel}
            onChange={(e) => setVehicleModel(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
          <input
            type="number"
            required
            placeholder="Año *"
            min={1950}
            max={2030}
            value={vehicleYear}
            onChange={(e) => setVehicleYear(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
          <input
            type="number"
            placeholder="Kilometraje (Km)"
            value={vehicleMileage}
            onChange={(e) => setVehicleMileage(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
          <input
            type="text"
            placeholder="Matrícula / Placa"
            value={vehiclePlate}
            onChange={(e) => setVehiclePlate(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
          <select
            value={vehicleTransmission}
            onChange={(e) => setVehicleTransmission(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          >
            <option value="Automática">Automática</option>
            <option value="Mecánica">Mecánica</option>
            <option value="Tiptronic">Tiptronic</option>
          </select>
          <select
            value={vehicleOrigin}
            onChange={(e) => setVehicleOrigin(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          >
            <option value="Agencia">Procedencia: Agencia</option>
            <option value="Rodado">Procedencia: Rodado</option>
          </select>

          {showSellFields && (
            <>
              <input
                type="number"
                placeholder="Precio esperado"
                value={expectedPrice}
                onChange={(e) => setExpectedPrice(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
              />
              <select
                value={expectedCurrency}
                onChange={(e) => setExpectedCurrency(e.target.value as 'USD' | 'GTQ')}
                className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
              >
                <option value="GTQ">Quetzales (Q)</option>
                <option value="USD">Dólares ($)</option>
              </select>
            </>
          )}
        </div>
      )}

      {showFinancingFields && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={applicantType}
            onChange={(e) => setApplicantType(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          >
            <option value="Persona Individual">Persona Individual</option>
            <option value="Persona Jurídica">Persona Jurídica / Empresa</option>
          </select>
          <select
            value={preferredPartner}
            onChange={(e) => setPreferredPartner(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          >
            {financingPartners.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
            <option value="Asesoría general">Que me recomienden la mejor opción</option>
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          required
          placeholder="Nombre *"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
        />
        <input
          type="email"
          required
          placeholder="Correo *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
        />
        <input
          type="tel"
          required
          placeholder="Teléfono *"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
        />
      </div>

      {showSellFields && (
        <label className="block border border-dashed border-zinc-300 rounded-xl p-4 text-center cursor-pointer hover:bg-zinc-50 transition-colors">
          <Upload className="w-5 h-5 text-zinc-500 mx-auto mb-1" />
          <span className="text-xs font-semibold text-zinc-700 block">
            {photos.length > 0
              ? `${photos.length} fotografía(s) seleccionada(s)`
              : 'Adjuntar fotografías del vehículo (opcional, máx. 4 JPG/PNG/WebP)'}
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 4))}
            className="hidden"
          />
        </label>
      )}

      <textarea
        rows={3}
        placeholder="Comentarios adicionales o mensaje..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
      />

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 bg-autospot hover:bg-autospot-hover text-obsidian font-bold text-sm py-3 rounded-xl transition-colors disabled:opacity-60"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {loading ? 'Enviando...' : submitLabel}
      </button>
    </form>
  )
}
