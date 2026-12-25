"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

export default function ImageGallery({ images, thumbnail, title }: {
  images: string[]
  thumbnail?: string
  title: string
}) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const [selected, setSelected] = useState<string>()
  const stripRef = useRef<HTMLDivElement>(null)
  const activeThumbnailRef = useRef<HTMLButtonElement>(null)
  const gallery = images.filter(url => !failed.has(url))
  const visibleImages = gallery.length ? gallery : thumbnail && !failed.has(thumbnail) ? [thumbnail] : []
  const active = selected && visibleImages.includes(selected) ? selected : visibleImages[0]
  const activeIndex = visibleImages.indexOf(active)
  const imageCount = visibleImages.length
  const markFailed = (url: string) => setFailed(previous => previous.has(url) ? previous : new Set(previous).add(url))

  useEffect(() => {
    const strip = stripRef.current
    const thumbnail = activeThumbnailRef.current
    if (!strip || !thumbnail) return

    const stripBounds = strip.getBoundingClientRect()
    const thumbnailBounds = thumbnail.getBoundingClientRect()
    if (thumbnailBounds.left < stripBounds.left) {
      strip.scrollLeft += thumbnailBounds.left - stripBounds.left
    } else if (thumbnailBounds.right > stripBounds.right) {
      strip.scrollLeft += thumbnailBounds.right - stripBounds.right
    }
  }, [active, activeIndex, imageCount])

  return (
    <div className="min-w-0 space-y-3 md:space-y-4" data-testid="product-gallery">
      {active ? (
        <div className="relative aspect-square overflow-hidden rounded-md border border-gray-200 bg-white">
          <Image
            key={active}
            src={active}
            alt={title}
            fill
            unoptimized
            loading="eager"
            className="object-contain p-3"
            onError={() => markFailed(active)}
          />
          {imageCount > 1 && (
            <div className="pointer-events-none absolute inset-x-2 top-1/2 flex -translate-y-1/2 justify-between sm:inset-x-3">
              <button
                type="button"
                aria-label="Попереднє фото"
                disabled={activeIndex === 0}
                onClick={() => setSelected(visibleImages[activeIndex - 1])}
                className="pointer-events-auto grid size-11 place-items-center rounded-full border border-gray-200 bg-white/95 text-[#222529] enabled:hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0155b5] disabled:opacity-50"
              >
                <ChevronLeftIcon aria-hidden="true" className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Наступне фото"
                disabled={activeIndex === imageCount - 1}
                onClick={() => setSelected(visibleImages[activeIndex + 1])}
                className="pointer-events-auto grid size-11 place-items-center rounded-full border border-gray-200 bg-white/95 text-[#222529] enabled:hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0155b5] disabled:opacity-50"
              >
                <ChevronRightIcon aria-hidden="true" className="size-5" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-gray-500"
          role="img" aria-label="Фото товару недоступне"
        >
          <PlaceholderImage aria-hidden="true" size={48} />
        </div>
      )}
      {imageCount > 1 && (
        <>
          <div
            ref={stripRef}
            role="group"
            aria-label="Фото товару"
            className="grid min-w-0 auto-cols-[calc(25%-0.5625rem)] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain"
          >
            {visibleImages.map((url, index) => (
              <button
                key={url}
                ref={url === active ? activeThumbnailRef : undefined}
                type="button"
                aria-label={`Фото ${index + 1}`}
                aria-pressed={url === active}
                onClick={() => setSelected(url)}
                className="relative aspect-square min-w-0 overflow-hidden rounded-sm border-2 border-gray-200 bg-white hover:border-gray-400 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0155b5] aria-pressed:border-[#222529]"
              >
                <Image src={url} alt="" fill unoptimized className="object-contain p-1" onError={() => markFailed(url)} />
              </button>
            ))}
          </div>
          <span className="sr-only" aria-live="polite">{`Фото ${activeIndex + 1} з ${imageCount}`}</span>
        </>
      )}
    </div>
  )
}
