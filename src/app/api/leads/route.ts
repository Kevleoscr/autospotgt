import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { leadSchema } from '@/lib/validators/leads'
import {
  checkRateLimit,
  getClientIp,
  MAX_JSON_BODY_BYTES,
  MAX_TOTAL_UPLOAD_BYTES,
  MAX_UPLOAD_FILES,
  sanitizeAndValidateImageBuffer,
  validateUploadedImage,
} from '@/lib/security'

export async function POST(req: NextRequest) {
  const ip = getClientIp(req)
  const rate = checkRateLimit(ip, {
    bucket: 'leads',
    max: 15,
    windowMs: 10 * 60 * 1000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Demasiadas solicitudes. Por favor espera unos minutos e intenta de nuevo.' },
      { status: 429 },
    )
  }

  const contentType = req.headers.get('content-type') || ''
  const isMultipart = contentType.includes('multipart/form-data')
  const contentLengthHeader = req.headers.get('content-length')
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : 0

  if (Number.isFinite(contentLength) && contentLength > 0) {
    const maxAllowed = isMultipart ? MAX_TOTAL_UPLOAD_BYTES : MAX_JSON_BODY_BYTES
    if (contentLength > maxAllowed) {
      return NextResponse.json(
        { ok: false, error: 'El tamaño de la solicitud excede el límite permitido.' },
        { status: 413 },
      )
    }
  }

  try {
    let rawBody: Record<string, unknown> = {}
    const uploadedFiles: File[] = []

    if (isMultipart) {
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

    // 1. Validar campos del formulario antes de procesar archivos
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

    // 2. Validar existencia de vehicleId antes de subir archivos
    let vehicleRel: number | string | undefined
    if (data.vehicleId) {
      const numericId = Number(data.vehicleId)
      vehicleRel = Number.isNaN(numericId) ? data.vehicleId : numericId
      try {
        await payload.findByID({
          collection: 'vehicles',
          id: vehicleRel,
          depth: 0,
        })
      } catch {
        return NextResponse.json(
          { ok: false, error: 'El vehículo seleccionado no existe o ya no está disponible.' },
          { status: 400 },
        )
      }
    }

    // 3. Validar y sanitizar imágenes con sharp en memoria (magic bytes + strip EXIF)
    const sanitizedUploads: Array<{ buffer: Buffer; mimeType: string; name: string }> = []
    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i]
      const fileError = validateUploadedImage(file)
      if (fileError) {
        return NextResponse.json({ ok: false, error: fileError }, { status: 400 })
      }
      const rawBuffer = Buffer.from(await file.arrayBuffer())
      const sanitized = await sanitizeAndValidateImageBuffer(rawBuffer, file.name)
      if (!sanitized.ok) {
        return NextResponse.json({ ok: false, error: sanitized.error }, { status: 400 })
      }
      sanitizedUploads.push({
        buffer: sanitized.buffer,
        mimeType: sanitized.mimeType,
        name: `lead-${Date.now()}-${i + 1}.${sanitized.ext}`,
      })
    }

    // 4. Persistir adjuntos en colección privada lead-media con rollback ante fallo
    const createdMediaIds: number[] = []
    const photoIds: Array<{ image: number }> = []

    try {
      for (const uploadItem of sanitizedUploads) {
        const mediaDoc = await payload.create({
          collection: 'lead-media',
          overrideAccess: true,
          file: {
            data: uploadItem.buffer,
            mimetype: uploadItem.mimeType,
            name: uploadItem.name,
            size: uploadItem.buffer.byteLength,
          },
          data: {
            alt: 'Fotografía adjunta por prospecto',
          },
        })
        const mediaId = Number(mediaDoc.id)
        createdMediaIds.push(mediaId)
        photoIds.push({ image: mediaId })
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
    } catch (innerError) {
      for (const orphanId of createdMediaIds) {
        await payload
          .delete({
            collection: 'lead-media',
            id: orphanId,
            overrideAccess: true,
          })
          .catch(() => {})
      }
      throw innerError
    }
  } catch (error) {
    console.error('[api/leads] Error al registrar solicitud:', error)
    return NextResponse.json(
      {
        ok: false,
        error: 'Error interno al procesar tu solicitud. Intenta de nuevo en unos momentos.',
      },
      { status: 500 },
    )
  }
}
