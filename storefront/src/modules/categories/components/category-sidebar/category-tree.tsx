"use client"

import { ChevronDown } from "@medusajs/icons"
import type { CatalogCategoryLink } from "@lib/data/catalog-navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useId, useState, type ReactNode } from "react"

export default function CategoryTree({ categories, roots, currentKey }: {
  categories: CatalogCategoryLink[]
  roots: CatalogCategoryLink[]
  currentKey?: string
}) {
  const treeId = useId()
  const byKey = new Map(categories.map(category => [category.key, category]))
  const byParent = new Map<string, CatalogCategoryLink[]>()
  for (const category of categories) {
    const parentKey = category.parentKey
    if (!parentKey) continue

    const siblings = byParent.get(parentKey) ?? []
    siblings.push(category)
    byParent.set(parentKey, siblings)
  }

  const [expanded, setExpanded] = useState(() => {
    const activePath = new Set<string>()
    let key = currentKey
    while (key && !activePath.has(key)) {
      activePath.add(key)
      key = byKey.get(key)?.parentKey ?? undefined
    }
    return activePath
  })

  function renderRows(items: CatalogCategoryLink[]): ReactNode {
    return items.map(({ key, name, href }) => {
      const active = key === currentKey
      const children = byParent.get(key) ?? []
      const isOpen = expanded.has(key)
      const childrenId = `${treeId}-${encodeURIComponent(key)}`

      return (
        <li key={key} className="border-b border-[#ededed] last:border-b-0">
          <div className="flex items-center pl-1">
            {children.length > 0 ? (
              <button
                type="button"
                aria-label={`Підкатегорії «${name}»`}
                aria-expanded={isOpen}
                aria-controls={childrenId}
                onClick={() => setExpanded(previous => {
                  const next = new Set(previous)
                  if (next.has(key)) next.delete(key)
                  else next.add(key)
                  return next
                })}
                className="grid min-h-11 w-11 shrink-0 place-items-center rounded text-gray-500 hover:bg-gray-50 hover:text-[#0155b5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0155b5]"
              >
                <ChevronDown aria-hidden="true" className={isOpen ? "size-4" : "size-4 -rotate-90"} />
              </button>
            ) : (
              <span className="grid w-11 shrink-0 place-items-center text-gray-500" aria-hidden="true">
                <ChevronDown className="size-4 -rotate-90" />
              </span>
            )}
            <LocalizedClientLink
              href={href}
              aria-current={active ? "location" : undefined}
              className={`flex min-h-[50px] min-w-0 flex-1 items-center rounded py-2 pr-2 text-base [overflow-wrap:anywhere] hover:text-[#0155b5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0155b5] ${active ? "font-semibold text-[#0155b5]" : "text-[#525a63]"}`}
            >
              {name}
            </LocalizedClientLink>
          </div>
          {children.length > 0 && (
            <ul id={childrenId} hidden={!isOpen} className="ml-5 border-l border-[#ededed]">
              {isOpen && renderRows(children)}
            </ul>
          )}
        </li>
      )
    })
  }

  return <ul>{renderRows(roots)}</ul>
}
