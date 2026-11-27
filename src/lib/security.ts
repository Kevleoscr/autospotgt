const RATE_WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 15

const ipStore = new Map<string, number[]>()

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const key = ip || 'unknown'
  const timestamps = (ipStore.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS)

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipStore.set(key, timestamps)
    return { allowed: false, remaining: 0 }
  }

  timestamps.push(now)
  ipStore.set(key, timestamps)
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - timestamps.length }
}

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_UPLOAD_FILES = 4

export function validateUploadedImage(file: File): string | null {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return `El archivo "${file.name}" debe ser JPG, PNG o WebP.`
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `El archivo "${file.name}" supera el límite de 5 MB.`
  }
  return null
}
