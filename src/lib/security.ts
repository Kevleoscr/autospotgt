import type { NextRequest } from 'next/server'
import sharp from 'sharp'

const DEFAULT_WINDOW_MS = 10 * 60 * 1000
const DEFAULT_MAX_REQUESTS = 15
const MAX_IP_STORE_KEYS = 5000
const PRUNE_THRESHOLD = 1000

const ipStore = new Map<string, { timestamps: number[]; windowMs: number }>()

export interface RateLimitOptions {
  bucket?: string
  max?: number
  windowMs?: number
}

function pruneIpStore(now: number) {
  for (const [key, entry] of ipStore.entries()) {
    const active = entry.timestamps.filter((ts) => now - ts < entry.windowMs)
    if (active.length === 0) {
      ipStore.delete(key)
    } else if (active.length !== entry.timestamps.length) {
      ipStore.set(key, { timestamps: active, windowMs: entry.windowMs })
    }
  }
  while (ipStore.size >= MAX_IP_STORE_KEYS) {
    const oldestKey = ipStore.keys().next().value
    if (!oldestKey) break
    ipStore.delete(oldestKey)
  }
}

export function checkRateLimit(
  ip: string,
  options: RateLimitOptions = {},
): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const bucket = options.bucket || 'default'
  const maxRequests = options.max ?? DEFAULT_MAX_REQUESTS
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS

  if (ipStore.size > PRUNE_THRESHOLD) {
    pruneIpStore(now)
  }

  const key = `${bucket}:${ip || 'unknown'}`
  const existing = ipStore.get(key)
  const timestamps = (existing?.timestamps || []).filter((ts) => now - ts < windowMs)

  if (timestamps.length >= maxRequests) {
    ipStore.delete(key)
    ipStore.set(key, { timestamps, windowMs })
    return { allowed: false, remaining: 0 }
  }

  timestamps.push(now)
  ipStore.delete(key)
  ipStore.set(key, { timestamps, windowMs })
  return { allowed: true, remaining: maxRequests - timestamps.length }
}

export function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim()
  const realIp = req.headers.get('x-real-ip')?.trim()
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const raw = cfIp || realIp || forwarded || 'local'
  return raw.slice(0, 64)
}

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const ALLOWED_SHARP_FORMATS = new Set(['jpeg', 'png', 'webp'])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_UPLOAD_FILES = 4
export const MAX_TOTAL_UPLOAD_BYTES = 22 * 1024 * 1024
export const MAX_JSON_BODY_BYTES = 100 * 1024

export function validateUploadedImage(file: File): string | null {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return `El archivo "${file.name}" debe ser JPG, PNG o WebP.`
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `El archivo "${file.name}" supera el límite de 5 MB.`
  }
  return null
}

export type SanitizedImageResult =
  | { ok: true; buffer: Buffer; mimeType: 'image/webp'; ext: 'webp' }
  | { ok: false; error: string }

export async function sanitizeAndValidateImageBuffer(
  buffer: Buffer,
  fileName: string,
): Promise<SanitizedImageResult> {
  try {
    const image = sharp(buffer, { limitInputPixels: 40_000_000 })
    const metadata = await image.metadata()
    if (!metadata.format || !ALLOWED_SHARP_FORMATS.has(metadata.format)) {
      return {
        ok: false,
        error: `El archivo "${fileName}" no corresponde a una imagen JPG, PNG o WebP válida.`,
      }
    }

    const sanitizedBuffer = await sharp(buffer, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer()

    return {
      ok: true,
      buffer: sanitizedBuffer,
      mimeType: 'image/webp',
      ext: 'webp',
    }
  } catch {
    return {
      ok: false,
      error: `No pudimos procesar la imagen "${fileName}". Verifica que no esté dañada.`,
    }
  }
}

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/

export function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && HEX_COLOR_RE.test(val.trim())
}

export function isSafeHref(
  val: unknown,
  options: { allowRelative?: boolean } = {},
): boolean {
  if (typeof val !== 'string') return false
  const trimmed = val.trim()
  if (!trimmed) return false
  if (options.allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}
