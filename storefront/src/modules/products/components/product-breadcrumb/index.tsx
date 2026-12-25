"use client"

/**
 * ProductBreadcrumb — хлібні крихти на картці товару (Porto-стиль).
 *
 * Показує повний шлях категорій товару (той самий каскад дропдаунів,
 * що й на сторінці категорії — вибір одразу переносить у відповідну
 * категорію каталогу), а останнім сегментом — назву самого товару
 * (звичайний, не клікабельний текст, як прийнято в Porto: Home / Shop / Product).
 *
 * Компактні dropdown'и (PortoListbox) — ширина під текст вибраного
 * пункту, а не під найдовший варіант списку.
 */

import { useParams, useRouter } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PortoListbox from "@modules/common/components/porto-listbox"
import BreadcrumbArrow from "@modules/common/components/breadcrumb-arrow"
import { Fragment } from "react"
import type { StrapiCategory } from "@lib/data/strapi"

type Props = {
  allCategories: StrapiCategory[]
  leafSlug: string | null
  productTitle: string
}

export default function ProductBreadcrumb({ allCategories, leafSlug, productTitle }: Props) {
  const router = useRouter()
  const { countryCode } = useParams<{ countryCode: string }>()

  const bySlug = new Map(allCategories.map((c) => [c.slug, c]))
  const current = leafSlug ? bySlug.get(leafSlug) : undefined

  // Ланцюжок від кореня до категорії товару (якщо категорія відома)
  const path: StrapiCategory[] = []
  let node: StrapiCategory | undefined = current
  while (node) {
    path.unshift(node)
    node = node.parent ? bySlug.get(node.parent.slug) : undefined
  }

  const roots = allCategories.filter((c) => !c.parent)

  const getChildrenOf = (parentSlug: string): StrapiCategory[] => {
    const parent = bySlug.get(parentSlug)
    if (!parent) return []
    return parent.children
      .map((ch) => bySlug.get(ch.slug))
      .filter((c): c is StrapiCategory => Boolean(c))
  }

  const goTo = (slug: string) => {
    if (slug) router.push(`/${countryCode}/catalog/${slug}`)
  }

  return (
    <nav className="flex items-center gap-2 mb-6 text-[15px] text-gray-500 flex-wrap justify-start">
      <LocalizedClientLink href="/" className="hover:text-[#0155b5] font-medium shrink-0">
        Головна
      </LocalizedClientLink>
      <BreadcrumbArrow />

      {path.length > 0 ? (
        <>
          {/* Корінь — дропдаун усіх кореневих категорій */}
          <PortoListbox
            value={path[0].slug}
            onChange={goTo}
            isActive={false}
            options={roots.map((r) => ({ value: r.slug, label: r.name }))}
          />

          {path.map((segment, i) => {
            const children = getChildrenOf(segment.slug)
            const hasChildren = children.length > 0
            const activeChildSlug = path[i + 1]?.slug

            return (
              <Fragment key={segment.slug}>
                <BreadcrumbArrow />
                {hasChildren ? (
                  <PortoListbox
                    value={activeChildSlug || segment.slug}
                    onChange={goTo}
                    isActive={false}
                    options={[
                      { value: segment.slug, label: segment.name },
                      ...children.map((ch) => ({ value: ch.slug, label: ch.name })),
                    ]}
                  />
                ) : (
                  <span className="min-w-0 break-words font-medium text-gray-700">{segment.name}</span>
                )}
              </Fragment>
            )
          })}
          <BreadcrumbArrow />
        </>
      ) : (
        <>
          <LocalizedClientLink href="/catalog" className="hover:text-[#0155b5] font-medium shrink-0">
            Каталог
          </LocalizedClientLink>
          <BreadcrumbArrow />
        </>
      )}

      {/* Останній сегмент — сам товар, не клікабельний */}
      <span className="text-gray-900 font-semibold truncate max-w-[320px]">
        {productTitle}
      </span>
    </nav>
  )
}
