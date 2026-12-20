"use client"

import { clx } from "@medusajs/ui"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

/**
 * Pagination — Porto-стиль: округла картка-контейнер, стрілки ‹ › по краях,
 * активна сторінка — заповнений синій квадрат, решта — контурні кнопки.
 */
export function Pagination({
  page,
  totalPages,
  'data-testid': dataTestid
}: {
  page: number
  totalPages: number
  'data-testid'?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const arrayRange = (start: number, stop: number) =>
    Array.from({ length: stop - start + 1 }, (_, index) => start + index)

  const goToPage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    const params = new URLSearchParams(searchParams)
    params.set("page", newPage.toString())
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const pageBtnClass = (isCurrent: boolean) =>
    clx(
      "min-w-[34px] h-[34px] px-1 flex items-center justify-center rounded-md text-[14px] font-semibold transition-colors",
      isCurrent
        ? "bg-[#0155b5] text-white"
        : "text-[#0155b5] hover:bg-[#0155b5]/10"
    )

  const renderPageButton = (p: number, label: string | number, isCurrent: boolean) => (
    <button
      key={p}
      className={pageBtnClass(isCurrent)}
      disabled={isCurrent}
      onClick={() => goToPage(p)}
    >
      {label}
    </button>
  )

  const renderEllipsis = (key: string) => (
    <span key={key} className="w-[34px] h-[34px] flex items-center justify-center text-gray-400 select-none">
      …
    </span>
  )

  const renderPageButtons = () => {
    const buttons = []

    if (totalPages <= 7) {
      buttons.push(...arrayRange(1, totalPages).map((p) => renderPageButton(p, p, p === page)))
    } else if (page <= 4) {
      buttons.push(...arrayRange(1, 5).map((p) => renderPageButton(p, p, p === page)))
      buttons.push(renderEllipsis("e1"))
      buttons.push(renderPageButton(totalPages, totalPages, totalPages === page))
    } else if (page >= totalPages - 3) {
      buttons.push(renderPageButton(1, 1, 1 === page))
      buttons.push(renderEllipsis("e2"))
      buttons.push(...arrayRange(totalPages - 4, totalPages).map((p) => renderPageButton(p, p, p === page)))
    } else {
      buttons.push(renderPageButton(1, 1, 1 === page))
      buttons.push(renderEllipsis("e3"))
      buttons.push(...arrayRange(page - 1, page + 1).map((p) => renderPageButton(p, p, p === page)))
      buttons.push(renderEllipsis("e4"))
      buttons.push(renderPageButton(totalPages, totalPages, totalPages === page))
    }

    return buttons
  }

  if (totalPages < 1 || (totalPages === 1 && page === 1)) return null

  return (
    <div className="flex justify-center w-full mt-12">
      <div
        className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-lg border border-ui-border-base bg-white p-1.5 shadow-sm"
        data-testid={dataTestid}
      >
        <button
          aria-label="Попередня сторінка"
          onClick={() => goToPage(Math.min(page - 1, totalPages))}
          disabled={page <= 1}
          className="w-[34px] h-[34px] flex items-center justify-center rounded-md text-[#0155b5] hover:bg-[#0155b5]/10 disabled:text-gray-300 disabled:hover:bg-transparent transition-colors"
        >
          <svg width="7" height="12" viewBox="0 0 7 12" fill="none"><path d="M6 1L1 6L6 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>

        {renderPageButtons()}

        <button
          aria-label="Наступна сторінка"
          onClick={() => goToPage(page + 1)}
          disabled={page >= totalPages}
          className="w-[34px] h-[34px] flex items-center justify-center rounded-md text-[#0155b5] hover:bg-[#0155b5]/10 disabled:text-gray-300 disabled:hover:bg-transparent transition-colors"
        >
          <svg width="7" height="12" viewBox="0 0 7 12" fill="none"><path d="M1 1L6 6L1 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  )
}
