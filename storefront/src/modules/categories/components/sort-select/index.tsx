"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"

export default function SortSelect({ sortBy }: { sortBy: string }) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const params = new URLSearchParams(searchParams)
        params.set("sortBy", e.target.value)
        params.delete("page")
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }

    return (
        <div className="flex items-center gap-x-2">
            <span className="text-[10px] uppercase text-ui-fg-muted font-bold whitespace-nowrap">Сортувати:</span>
            <select
                aria-label="Сортування товарів"
                value={sortBy}
                onChange={handleChange}
                className="min-h-10 rounded border border-gray-200 bg-white px-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0155b5]"
            >
                <option value="created_at">Новинки</option>
                <option value="price_asc">Найдешевші</option>
                <option value="price_desc">Найдорожчі</option>
            </select>
        </div>
    )
}
