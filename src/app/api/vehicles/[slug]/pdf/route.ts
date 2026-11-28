import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import sharp from 'sharp'
import { getSiteSettings, getVehicleBySlug } from '@/lib/payload'
import { convertPrice, formatCurrency, type CurrencyCode } from '@/lib/currency'
import {
  DRIVETRAIN_LABELS,
  FUEL_LABELS,
  ORIGIN_LABELS,
  STATUS_LABELS,
  TRANSMISSION_LABELS,
} from '@/lib/labels'
import { checkRateLimit, getClientIp } from '@/lib/security'

export const dynamic = 'force-dynamic'

const SLUG_RE = /^[a-z0-9-]+$/i

function sanitizeAscii(text: string): string {
  return text
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const ip = getClientIp(req)
  const rate = checkRateLimit(ip, {
    bucket: 'pdf',
    max: 40,
    windowMs: 5 * 60 * 1000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Demasiadas descargas seguidas. Intenta en unos minutos.' },
      { status: 429 },
    )
  }

  const { slug } = await context.params
  if (!slug || slug.length > 140 || !SLUG_RE.test(slug)) {
    return NextResponse.json({ error: 'Identificador de vehículo inválido' }, { status: 400 })
  }

  const [vehicle, settings] = await Promise.all([
    getVehicleBySlug(slug),
    getSiteSettings(),
  ])

  if (!vehicle) {
    return NextResponse.json({ error: 'Vehículo no encontrado' }, { status: 404 })
  }

  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([595.28, 841.89]) // A4
  const { width, height } = page.getSize()

  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)

  const obsidian = rgb(0.043, 0.051, 0.063)
  const yellow = rgb(1, 0.8, 0)
  const white = rgb(1, 1, 1)
  const darkText = rgb(0.12, 0.14, 0.17)
  const mutedText = rgb(0.42, 0.45, 0.5)
  const lightBg = rgb(0.96, 0.97, 0.98)
  const borderGray = rgb(0.86, 0.88, 0.9)

  // Header negro + acento amarillo
  page.drawRectangle({ x: 0, y: height - 96, width, height: 96, color: obsidian })
  page.drawRectangle({ x: 0, y: height - 101, width, height: 5, color: yellow })

  page.drawText('AUTO SPOT GT', {
    x: 40,
    y: height - 42,
    size: 20,
    font: fontBold,
    color: white,
  })
  page.drawText('FICHA TÉCNICA OFICIAL', {
    x: 40,
    y: height - 64,
    size: 10,
    font: fontBold,
    color: yellow,
  })

  if (vehicle.stockCode) {
    page.drawText(`CÓDIGO: ${sanitizeAscii(String(vehicle.stockCode))}`, {
      x: width - 170,
      y: height - 48,
      size: 10,
      font: fontBold,
      color: white,
    })
  }
  const statusLabel = STATUS_LABELS[String(vehicle.status)]?.label || 'Disponible'
  page.drawText(`ESTADO: ${sanitizeAscii(statusLabel.toUpperCase())}`, {
    x: width - 170,
    y: height - 64,
    size: 9,
    font: fontRegular,
    color: yellow,
  })

  // Título y precio
  let cursorY = height - 135
  const brandName =
    typeof vehicle.brand === 'object' && vehicle.brand !== null
      ? vehicle.brand.name
      : ''
  const catName =
    typeof vehicle.category === 'object' && vehicle.category !== null
      ? vehicle.category.name
      : ''

  page.drawText(sanitizeAscii(`${brandName}${catName ? ` | ${catName}` : ''} | ${vehicle.year}`), {
    x: 40,
    y: cursorY,
    size: 10,
    font: fontBold,
    color: mutedText,
  })

  cursorY -= 24
  page.drawText(sanitizeAscii(String(vehicle.title)), {
    x: 40,
    y: cursorY,
    size: 20,
    font: fontBold,
    color: darkText,
  })

  cursorY -= 24
  const baseCur = (vehicle.currency as CurrencyCode) || 'USD'
  const otherCur: CurrencyCode = baseCur === 'USD' ? 'GTQ' : 'USD'
  const basePriceStr = formatCurrency(Number(vehicle.priceAmount), baseCur)
  const altPriceStr = formatCurrency(
    convertPrice(Number(vehicle.priceAmount), baseCur, otherCur, settings.usdToGtqRate),
    otherCur,
  )

  page.drawText(sanitizeAscii(`${basePriceStr}   (Aprox. ${altPriceStr})`), {
    x: 40,
    y: cursorY,
    size: 15,
    font: fontBold,
    color: obsidian,
  })

  if (vehicle.spotCertified) {
    page.drawRectangle({ x: width - 175, y: cursorY - 4, width: 135, height: 22, color: yellow })
    page.drawText('AUTO SPOT CERTIFIED', {
      x: width - 164,
      y: cursorY + 3,
      size: 9,
      font: fontBold,
      color: obsidian,
    })
  }

  // Imagen principal usando variante card pre-generada y ruta validada contra path traversal
  cursorY -= 16
  const mediaObj =
    typeof vehicle.primaryImage === 'object' && vehicle.primaryImage !== null
      ? vehicle.primaryImage
      : null
  const targetFilename = mediaObj?.sizes?.card?.filename || mediaObj?.filename
  if (targetFilename) {
    const mediaRoot = path.resolve(process.cwd(), 'media')
    const mediaPath = path.resolve(mediaRoot, targetFilename)
    if (mediaPath.startsWith(mediaRoot + path.sep) && fs.existsSync(mediaPath)) {
      try {
        const rawBuf = fs.readFileSync(mediaPath)
        const jpgBuf = await sharp(rawBuf)
          .resize(900, 520, { fit: 'cover' })
          .jpeg({ quality: 85 })
          .toBuffer()
        const embeddedImg = await pdfDoc.embedJpg(jpgBuf)
        const imgW = width - 80
        const imgH = 220
        page.drawImage(embeddedImg, {
          x: 40,
          y: cursorY - imgH,
          width: imgW,
          height: imgH,
        })
        cursorY -= imgH + 22
      } catch {
        cursorY -= 10
      }
    }
  }

  // Tabla de especificaciones
  page.drawText('ESPECIFICACIONES PRINCIPALES', {
    x: 40,
    y: cursorY,
    size: 11,
    font: fontBold,
    color: obsidian,
  })
  cursorY -= 12

  const specs: Array<[string, string]> = [
    ['Año', String(vehicle.year)],
    ['Kilometraje', `${Number(vehicle.mileageKm).toLocaleString('en-US')} km`],
    ['Transmisión', TRANSMISSION_LABELS[String(vehicle.transmission)] || String(vehicle.transmission)],
    ['Combustible', FUEL_LABELS[String(vehicle.fuelType)] || String(vehicle.fuelType)],
  ]
  if (vehicle.drivetrain) specs.push(['Tracción', DRIVETRAIN_LABELS[String(vehicle.drivetrain)] || String(vehicle.drivetrain)])
  if (vehicle.engine) specs.push(['Motor', String(vehicle.engine)])
  if (vehicle.horsepower) specs.push(['Potencia', String(vehicle.horsepower)])
  if (vehicle.origin) specs.push(['Procedencia', ORIGIN_LABELS[String(vehicle.origin)] || String(vehicle.origin)])
  if (vehicle.exteriorColor) specs.push(['Color exterior', String(vehicle.exteriorColor)])
  if (vehicle.interiorColor) specs.push(['Color interior', String(vehicle.interiorColor)])
  if (vehicle.wheels) specs.push(['Aros', String(vehicle.wheels)])
  if (vehicle.isArmored) {
    specs.push(['Blindaje', vehicle.armorLevel ? String(vehicle.armorLevel) : 'Blindado'])
  }

  const colWidth = (width - 96) / 2
  const rowH = 24
  for (let i = 0; i < specs.length; i += 2) {
    const pair = [specs[i], specs[i + 1]].filter(Boolean) as Array<[string, string]>
    const rowY = cursorY - rowH
    pair.forEach(([label, val], idx) => {
      const boxX = 40 + idx * (colWidth + 16)
      page.drawRectangle({
        x: boxX,
        y: rowY,
        width: colWidth,
        height: rowH - 2,
        color: lightBg,
        borderColor: borderGray,
        borderWidth: 0.5,
      })
      page.drawText(sanitizeAscii(`${label}:`), {
        x: boxX + 8,
        y: rowY + 7,
        size: 8.5,
        font: fontBold,
        color: mutedText,
      })
      page.drawText(sanitizeAscii(val), {
        x: boxX + 88,
        y: rowY + 7,
        size: 9,
        font: fontRegular,
        color: darkText,
      })
    })
    cursorY = rowY - 4
  }

  // Equipamiento destacado
  if (Array.isArray(vehicle.highlights) && vehicle.highlights.length > 0 && cursorY > 120) {
    cursorY -= 14
    page.drawText('EQUIPAMIENTO DESTACADO', {
      x: 40,
      y: cursorY,
      size: 11,
      font: fontBold,
      color: obsidian,
    })
    cursorY -= 16
    for (const h of vehicle.highlights.slice(0, 6)) {
      if (!h?.label || cursorY < 75) break
      page.drawText(sanitizeAscii(`- ${h.label}`), {
        x: 46,
        y: cursorY,
        size: 9.5,
        font: fontRegular,
        color: darkText,
      })
      cursorY -= 14
    }
  }

  // Footer
  page.drawRectangle({ x: 0, y: 0, width, height: 52, color: obsidian })
  page.drawText(
    sanitizeAscii(`${settings.siteName}  |  ${settings.address}  |  Tel: ${settings.phoneMain}`),
    {
      x: 40,
      y: 28,
      size: 9,
      font: fontBold,
      color: white,
    },
  )
  page.drawText(
    sanitizeAscii(`WhatsApp: +${settings.whatsappNumber}  |  ${settings.email}  |  Tipo de cambio ref: Q${settings.usdToGtqRate}`),
    {
      x: 40,
      y: 13,
      size: 8,
      font: fontRegular,
      color: yellow,
    },
  )

  const pdfBytes = await pdfDoc.save()
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, '')
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="ficha-tecnica-${safeSlug}.pdf"`,
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
