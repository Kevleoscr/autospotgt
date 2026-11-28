'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'

export interface GalleryItem {
  url: string
  cardUrl?: string
  thumbUrl?: string
  alt: string
}

export function VehicleGallery({ items }: { items: GalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const safeItems = items.length > 0 ? items : []
  const current = safeItems[activeIndex]

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i + 1) % safeItems.length)
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i - 1 + safeItems.length) % safeItems.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxOpen, safeItems.length])

  if (safeItems.length === 0) {
    return (
      <div className="aspect-[16/10] bg-zinc-900 rounded-2xl flex items-center justify-center text-zinc-400">
        Fotografía no disponible
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] bg-zinc-950 rounded-2xl overflow-hidden group border border-zinc-200">
        <img
          src={current.cardUrl || current.url}
          alt={current.alt}
          width={800}
          height={600}
          decoding="async"
          fetchPriority={activeIndex === 0 ? 'high' : undefined}
          className="w-full h-full object-cover cursor-zoom-in"
          onClick={() => setLightboxOpen(true)}
        />

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-obsidian/80 hover:bg-obsidian text-white text-xs font-semibold px-3 py-2 rounded-lg backdrop-blur-sm transition-colors"
        >
          <Expand className="w-4 h-4 text-autospot" />
          Ampliar
        </button>

        {safeItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i - 1 + safeItems.length) % safeItems.length)}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/70 hover:bg-obsidian text-white"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i + 1) % safeItems.length)}
              aria-label="Siguiente foto"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/70 hover:bg-obsidian text-white"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {safeItems.length > 1 && (
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
          {safeItems.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                idx === activeIndex
                  ? 'border-autospot ring-2 ring-autospot/40'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={item.thumbUrl || item.url}
                alt={item.alt}
                width={400}
                height={300}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Cerrar galería"
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-6 h-6" />
          </button>

          {safeItems.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i - 1 + safeItems.length) % safeItems.length)}
              aria-label="Anterior"
              className="absolute left-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            src={current.url}
            alt={current.alt}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
          />

          {safeItems.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i + 1) % safeItems.length)}
              aria-label="Siguiente"
              className="absolute right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
