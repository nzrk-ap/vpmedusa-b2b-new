"use client"

import PlaceholderImage from "@modules/common/icons/placeholder-image"
import Image from "next/image"
import { useState } from "react"

export default function ImageGallery({ images, thumbnail, title }: {
  images: string[]
  thumbnail?: string
  title: string
}) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const [selected, setSelected] = useState<string>()
  const gallery = images.filter(url => !failed.has(url))
  const visibleImages = gallery.length ? gallery : thumbnail && !failed.has(thumbnail) ? [thumbnail] : []
  const active = selected && visibleImages.includes(selected) ? selected : visibleImages[0]
  const markFailed = (url: string) => setFailed(previous => previous.has(url) ? previous : new Set(previous).add(url))

  return (
    <div className="min-w-0 space-y-3" data-testid="product-gallery">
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
        </div>
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-gray-500"
          role="img" aria-label="Фото товару недоступне"
        >
          <PlaceholderImage aria-hidden="true" size={48} />
        </div>
      )}
      {visibleImages.length > 1 && (
        <div role="group" aria-label="Фото товару" className="flex flex-wrap gap-2">
          {visibleImages.map((url, index) => (
            <button type="button" key={url} aria-label={`Фото ${index + 1}`} aria-pressed={url === active}
              onClick={() => setSelected(url)}
              className="relative h-14 w-14 rounded border border-gray-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0155b5] aria-pressed:border-[#0155b5]"
            >
              <Image src={url} alt="" fill unoptimized className="object-contain p-1" onError={() => markFailed(url)} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
