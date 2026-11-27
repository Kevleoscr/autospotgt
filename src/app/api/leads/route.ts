import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { leadSchema } from '@/lib/validators/leads'
import { checkRateLimit, MAX_UPLOAD_FILES, validateUploadedImage } from '@/lib/security'

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local'

  const rate = checkRateLimit(ip)
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Demasiadas solicitudes. Por favor espera unos minutos e intenta de nuevo.' },
      { status: 429 },
    )
  }

  try {
    const contentType = req.headers.get('content-type') || ''
    let rawBody: Record<string, unknown> = {}
    const uploadedFiles: File[] = []

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()
      for (const [key, value] of formData.entries()) {
        if (key === 'photos' && value instanceof File && value.size > 0) {
          uploadedFiles.push(value)
        } else if (typeof value === 'string' && value.trim() !== '') {
          rawBody[key] = value
        }
      }
    } else {
      rawBody = await req.json()
    }

    if (uploadedFiles.length > MAX_UPLOAD_FILES) {
      return NextResponse.json(
        { ok: false, error: `Puedes adjuntar un máximo de ${MAX_UPLOAD_FILES} fotografías.` },
        { status: 400 },
      )
    }

    for (const file of uploadedFiles) {
      const fileError = validateUploadedImage(file)
      if (fileError) {
        return NextResponse.json({ ok: false, error: fileError }, { status: 400 })
      }
    }

    const parsed = leadSchema.safeParse(rawBody)
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]
      return NextResponse.json(
        {
          ok: false,
          error: firstIssue?.message || 'Revisa los campos del formulario.',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      )
    }

    const data = parsed.data
    const payload = await getPayloadClient()

    const photoIds: Array<{ image: number }> = []
    for (const file of uploadedFiles) {
      const buffer = Buffer.from(await file.arrayBuffer())
      const mediaDoc = await payload.create({
        collection: 'media',
        overrideAccess: true,
        file: {
          data: buffer,
          mimetype: file.type,
          name: `lead-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`,
          size: file.size,
        },
        data: {
          alt: `Foto enviada por ${data.fullName}`,
        },
      })
      photoIds.push({ image: Number(mediaDoc.id) })
    }

    let vehicleRel: number | string | undefined
    if (data.vehicleId) {
      const numericId = Number(data.vehicleId)
      vehicleRel = Number.isNaN(numericId) ? data.vehicleId : numericId
    }

    const created = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        leadType: data.leadType,
        status: 'nuevo',
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        message: data.message,
        ...(vehicleRel ? { vehicle: vehicleRel as number } : {}),
        vehicleBrand: data.vehicleBrand,
        vehicleModel: data.vehicleModel,
        vehicleYear: data.vehicleYear,
        vehicleMileage: data.vehicleMileage,
        vehiclePlate: data.vehiclePlate,
        vehicleTransmission: data.vehicleTransmission,
        vehicleOrigin: data.vehicleOrigin,
        expectedPrice: data.expectedPrice,
        expectedCurrency: data.expectedCurrency,
        applicantType: data.applicantType,
        preferredPartner: data.preferredPartner,
        desiredDownPayment: data.desiredDownPayment,
        desiredTermMonths: data.desiredTermMonths,
        ...(photoIds.length > 0 ? { photos: photoIds } : {}),
        sourcePath: data.sourcePath,
      },
    })

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Error interno al procesar tu solicitud.',
      },
      { status: 500 },
    )
  }
}
