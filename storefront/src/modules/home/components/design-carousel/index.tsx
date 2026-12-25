"use client"

import { useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { useParams } from "next/navigation"
import { StrapiCategory } from "@lib/data/strapi"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

type DesignCarouselProps = {
  categories: StrapiCategory[]
}

/**
 * DesignCarousel — карусель дизайн-серій розеток і вимикачів.
 * Показує дочірні категорії (серії на кшталт Asfora, Sedna, WL),
 * кожна картка веде на /catalog/{slug}.
 *
 * Фото серії береться з поля "image" категорії в Strapi (Cloudinary URL).
 * Додай фото в адмінці Strapi: Content Manager → Category → відповідна серія → Image.
 * Якщо фото не завантажено — показується заглушка (сіра плашка з іконкою).
 */
const DesignCarousel = ({ categories }: DesignCarouselProps) => {
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "ua"
  const trackRef = useRef<HTMLDivElement>(null)

  const series = categories.filter((c) => !!c.parent)

  const scrollByCards = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector<HTMLElement>("[data-card]")
    const cardWidth = card?.offsetWidth ?? 220
    track.scrollBy({ left: direction * (cardWidth + 16) })
  }

  if (series.length === 0) return null

  return (
    <section aria-labelledby="home-series-title" className="min-w-0 flex-1 rounded-md border border-gray-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <h2 id="home-series-title" className="text-lg font-bold md:text-xl">
          Популярні дизайни розеток і вимикачів
        </h2>
        {series.length > 1 && <div className="flex gap-2">
          <button
            type="button"
            aria-label="Попередні серії"
            onClick={() => scrollByCards(-1)}
            className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all"
          >
            <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
              <path d="M7 1L1 7L7 13" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Наступні серії"
            onClick={() => scrollByCards(1)}
            className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all"
          >
            <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
              <path d="M1 1L7 7L1 13" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>}
      </div>

      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto px-4 pb-4 motion-safe:scroll-smooth snap-x snap-mandatory"
      >
        {series.map((s) => (
          <Link
            key={s.slug}
            href={`/${countryCode}/catalog/${s.slug}`}
            data-card
            className="group w-[190px] flex-none snap-start overflow-hidden rounded-md border border-gray-200 bg-gray-50 hover:border-[#0155b5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0155b5]"
          >
            <div className="relative flex aspect-square items-center justify-center bg-gray-100">
              {s.imageUrl ? (
                <Image
                  src={s.imageUrl}
                  alt=""
                  fill
                  sizes="190px"
                  className="object-contain"
                />
              ) : (
                <PlaceholderImage aria-hidden="true" size={40} className="text-gray-400" />
              )}
            </div>
            <div className="px-3 py-3">
              <p className="break-words text-sm font-bold leading-tight text-slate-900">{s.name}</p>
              {s.parent?.name && (
                <p className="text-xs text-gray-500 mt-0.5">{s.parent.name}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default DesignCarousel
