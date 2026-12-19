"use client"

import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react"
import { ChevronDown, MagnifyingGlass } from "@medusajs/icons"
import type { StrapiCategory } from "@lib/data/strapi"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function NavbarClient({ categories, children }: {
  categories: StrapiCategory[]
  children: React.ReactNode
}) {
  const availableCategories = categories.filter(category => category.slug)
  const roots = availableCategories.filter(category => !category.parent && category.slug !== "asfora")

  return (
    <nav aria-label="Навігація магазину" className="storefront-navbar sticky top-0 z-[100] w-full border-b border-[#014a9c] bg-[#0155b5] text-white shadow-md">
      <div className="porto-container flex min-h-12 items-stretch justify-between gap-2">
        <Popover className="relative flex items-stretch bg-[#014a9c]">
          <LocalizedClientLink href="/catalog" className="flex items-center px-2 text-sm font-semibold md:px-4">
            Каталог
          </LocalizedClientLink>
          {roots.length > 0 && (
            <>
              <PopoverButton aria-label="Категорії каталогу" className="flex min-w-10 items-center justify-center border-l border-white/30">
                <ChevronDown aria-hidden="true" />
              </PopoverButton>
              <PopoverPanel className="storefront-navbar-menu absolute left-0 top-full max-h-[60vh] w-[min(36rem,calc(100vw-2.5rem))] overflow-auto rounded-b-md border border-gray-200 bg-white p-4 text-gray-900 shadow-xl">
                {({ close }) => (
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {roots.map(root => (
                      <li key={root.slug} className="min-w-0">
                        <LocalizedClientLink href={`/catalog/${root.slug}`} onClick={() => close()} className="block break-words py-1 font-semibold">
                          {root.name}
                        </LocalizedClientLink>
                        <ul>
                          {availableCategories.filter(category => category.parent?.slug === root.slug).map(category => (
                            <li key={category.slug}>
                              <LocalizedClientLink href={`/catalog/${category.slug}`} onClick={() => close()} className="block break-words py-1 pl-3 text-sm">
                                {category.name}
                              </LocalizedClientLink>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </PopoverPanel>
            </>
          )}
        </Popover>
        <div className="flex items-center gap-3 text-sm font-semibold md:gap-6">
          <LocalizedClientLink href="/search" aria-label="Пошук" className="flex items-center gap-2">
            <MagnifyingGlass aria-hidden="true" />
            <span className="hidden sm:inline">Пошук</span>
          </LocalizedClientLink>
          {children}
        </div>
      </div>
    </nav>
  )
}
