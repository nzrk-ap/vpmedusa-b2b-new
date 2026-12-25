"use client"

/**
 * CatalogBreadcrumb — хлібні крихти з каскадними випадаючими списками
 * для Strapi-каталогу.
 *
 * Компактні dropdown'и (PortoListbox) — ширина під текст вибраного
 * пункту, а не під найдовший варіант списку.
 *
 * Два режими:
 * 1. КОРІНЬ (currentSlug не переданий, сторінка /catalog): показуємо
 *    "Головна > Каталог ˅" — дропдаун одразу пропонує всі кореневі
 *    категорії (Електротовари, Тепла підлога і т.д.), вибір переходить
 *    на /catalog/[slug].
 * 2. КАТЕГОРІЯ (currentSlug переданий, сторінка /catalog/[slug]):
 *    "Головна > [дропдаун коренів] > [дропдаун дітей рівня 1] > ...".
 *    Для КОЖНОГО сегмента шляху (включно з коренем!) — якщо в нього є
 *    діти, малюємо ще один дропдаун із варіантами "лишитись на цьому
 *    рівні" + "перейти в одну з дочірніх категорій". Якщо глибший
 *    рівень уже обраний (є path[i+1]) — дропдаун показує його; якщо ще
 *    ні — показує поточний сегмент, а список дітей вже доступний для
 *    вибору.
 */

import { useParams, useRouter } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PortoListbox from "@modules/common/components/porto-listbox"
import BreadcrumbArrow from "@modules/common/components/breadcrumb-arrow"
import { Fragment } from "react"
import type { StrapiCategory } from "@lib/data/strapi"
import type { CatalogCategoryLink } from "@lib/data/catalog-navigation"

type Props = {
  allCategories: StrapiCategory[]
  currentSlug?: string
  rootLinks?: CatalogCategoryLink[]
}

export default function CatalogBreadcrumb({ allCategories, currentSlug, rootLinks = [] }: Props) {
  const router = useRouter()
  const { countryCode } = useParams<{ countryCode: string }>()

  const bySlug = new Map(allCategories.map((c) => [c.slug, c]))
  const roots = allCategories.filter((c) => !c.parent)

  const goTo = (slug: string) => {
    if (slug) router.push(`/${countryCode}/catalog/${slug}`)
  }

  // ─── РЕЖИМ 1: корінь каталогу (/catalog, категорія ще не обрана) ──────────
  if (!currentSlug) {
    return (
      <nav className="flex items-center gap-2 mb-6 text-[15px] text-gray-500 flex-wrap justify-start">
        <LocalizedClientLink href="/" className="hover:text-[#0155b5] font-medium shrink-0">
          Головна
        </LocalizedClientLink>
        <BreadcrumbArrow />
        {rootLinks.some(link => link.parentKey === null) ? (
          <PortoListbox
            value=""
            onChange={href => { if (href) router.push(`/${countryCode}${href}`) }}
            isActive={true}
            options={[
              { value: "", label: "Каталог" },
              ...rootLinks.filter(link => link.parentKey === null).map(link => ({ value: link.href, label: link.name })),
            ]}
          />
        ) : <span aria-current="page">Каталог</span>}
      </nav>
    )
  }

  // ─── РЕЖИМ 2: конкретна категорія (/catalog/[slug]) ────────────────────────
  const current = bySlug.get(currentSlug)
  if (!current) return null

  // Ланцюжок від кореня до поточної категорії
  const path: StrapiCategory[] = []
  let node: StrapiCategory | undefined = current
  while (node) {
    path.unshift(node)
    node = node.parent ? bySlug.get(node.parent.slug) : undefined
  }

  const getChildrenOf = (parentSlug: string): StrapiCategory[] => {
    const parent = bySlug.get(parentSlug)
    if (!parent) return []
    return parent.children
      .map((ch) => bySlug.get(ch.slug))
      .filter((c): c is StrapiCategory => Boolean(c))
  }

  return (
    <nav className="flex items-center gap-2 mb-6 text-[15px] text-gray-500 flex-wrap justify-start">
      <LocalizedClientLink href="/" className="hover:text-[#0155b5] font-medium shrink-0">
        Головна
      </LocalizedClientLink>
      <BreadcrumbArrow />

      {/* "Каталог" — дропдаун кореневих категорій (показує поточну кореневу) */}
      <PortoListbox
        value={path[0]?.slug || ""}
        onChange={goTo}
        isActive={path.length === 1 && getChildrenOf(path[0]?.slug || "").length === 0}
        options={roots.map((r) => ({ value: r.slug, label: r.name }))}
      />

      {path.map((segment, i) => {
        const children = getChildrenOf(segment.slug)
        const hasChildren = children.length > 0
        const isLast = i === path.length - 1
        const activeChildSlug = path[i + 1]?.slug

        // Якщо в цього сегмента немає дітей — йому нема що показувати
        // додатково (він і так вже відображений як обране значення в
        // дропдауні свого батьківського рівня, або як перший дропдаун
        // для кореня). Пропускаємо.
        if (!hasChildren) return null

        return (
          <Fragment key={segment.slug}>
            <BreadcrumbArrow />
            <PortoListbox
              value={activeChildSlug || segment.slug}
              onChange={goTo}
              isActive={isLast && !activeChildSlug}
              options={[
                { value: segment.slug, label: segment.name },
                ...children.map((ch) => ({ value: ch.slug, label: ch.name })),
              ]}
            />
          </Fragment>
        )
      })}
    </nav>
  )
}
