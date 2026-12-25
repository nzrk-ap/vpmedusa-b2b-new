"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"

/**
 * PageSizeSelect — робочий вибір кількості товарів на сторінці (12/24/48).
 * Пише параметр `limit` в URL і скидає `page` на 1, щоб не залишитись
 * на неіснуючій сторінці після зміни розміру.
 */
export default function PageSizeSelect({ limit }: { limit: string | number }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams)
    params.set("limit", e.target.value)
    params.delete("page")
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="flex items-center gap-x-2">
      <span className="text-[10px] uppercase text-ui-fg-muted font-bold font-sans whitespace-nowrap">
        Показати:
      </span>
      <select
        aria-label="Товарів на сторінці"
        value={String(limit)}
        onChange={handleChange}
        className="min-h-10 rounded border border-gray-200 bg-white px-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0155b5]"
      >
        <option value="12">12</option>
        <option value="24">24</option>
        <option value="48">48</option>
      </select>
    </div>
  )
}
