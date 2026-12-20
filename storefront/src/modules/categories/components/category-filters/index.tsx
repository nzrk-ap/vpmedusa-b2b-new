"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import type { CategoryFacets, FacetDimension } from "@lib/util/facets"
import { getColorHex, needsSwatchBorder } from "@lib/util/color-swatch"

type Props = {
  facets: CategoryFacets
}

const DIMENSION_LABELS: Record<FacetDimension, string> = {
  type: "Тип виробу",
  series: "Серія",
  brand: "Бренд",
  color: "Колір",
  ip_protection: "Ступінь захисту",
}

const DIMENSION_PARAM: Record<FacetDimension, string> = {
  type: "type",
  series: "series",
  brand: "brand",
  color: "color",
  ip_protection: "protection",
}

const DIMENSIONS: FacetDimension[] = ["type", "series", "brand", "color", "ip_protection"]

function readActive(searchParams: URLSearchParams, param: string): string[] {
  const raw = searchParams.get(param)
  return raw ? raw.split(",").filter(Boolean) : []
}

export default function CategoryFilters({ facets }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [collapsed, setCollapsed] = useState<Set<FacetDimension>>(new Set())

  const activeByDim: Record<FacetDimension, string[]> = {
    type: readActive(searchParams, DIMENSION_PARAM.type),
    series: readActive(searchParams, DIMENSION_PARAM.series),
    brand: readActive(searchParams, DIMENSION_PARAM.brand),
    color: readActive(searchParams, DIMENSION_PARAM.color),
    ip_protection: readActive(searchParams, DIMENSION_PARAM.ip_protection),
  }

  const hasActiveFilters = DIMENSIONS.some((d) => activeByDim[d].length > 0)

  const toggleValue = (dim: FacetDimension, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    const param = DIMENSION_PARAM[dim]
    const current = readActive(searchParams, param)
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]

    if (next.length > 0) {
      params.set(param, next.join(","))
    } else {
      params.delete(param)
    }
    // Скидаємо пагінацію при зміні фільтрів
    params.delete("page")
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const clearAll = () => {
    const params = new URLSearchParams(searchParams.toString())
    DIMENSIONS.forEach((d) => params.delete(DIMENSION_PARAM[d]))
    params.delete("page")
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const toggleCollapse = (dim: FacetDimension) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      next.has(dim) ? next.delete(dim) : next.add(dim)
      return next
    })
  }

  const visibleDimensions = DIMENSIONS.filter((d) => facets[d].length > 0)

  if (visibleDimensions.length === 0) return null

  return (
    <div className="sidebar-widget">
      <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-3">
        <h5 className="font-weight-semi-bold text-uppercase tracking-wide text-sm text-gray-800">
          Фільтри
        </h5>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-[#0155b5] hover:underline"
          >
            Скинути
          </button>
        )}
      </div>

      {visibleDimensions.map((dim) => {
        const isCollapsed = collapsed.has(dim)
        return (
          <div key={dim} className="mb-5">
            <button
              type="button"
              aria-expanded={!isCollapsed}
              onClick={() => toggleCollapse(dim)}
              className="flex items-center justify-between w-full text-left mb-2"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                {DIMENSION_LABELS[dim]}
              </span>
              <span className="text-gray-400 text-xs">{isCollapsed ? "+" : "−"}</span>
            </button>

            {!isCollapsed && (
              <div className="flex flex-col gap-2">
                {facets[dim].map(({ value, count }) => {
                  const checked = activeByDim[dim].includes(value)
                  return (
                    <label
                      key={value}
                      className="flex items-center justify-between gap-2 cursor-pointer group"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleValue(dim, value)}
                          className="w-4 h-4 border-gray-300 rounded-none accent-[#0155b5] cursor-pointer shrink-0"
                        />
                        {dim === "color" && (
                          <span
                            aria-hidden="true"
                            style={{ backgroundColor: getColorHex(value) }}
                            className={`h-3 w-3 shrink-0 rounded-full ${needsSwatchBorder(value) ? "border border-gray-300" : ""}`}
                          />
                        )}
                        <span
                          className={`min-w-0 break-words text-sm ${
                            checked ? "text-[#0155b5] font-medium" : "text-gray-600"
                          }`}
                        >
                          {value}
                        </span>
                      </span>
                      <span className="text-xs text-gray-400 shrink-0">{count}</span>
                    </label>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
