import { MagnifyingGlass } from "@medusajs/icons"
import Form from "next/form"

export default function StorefrontSearchForm({ countryCode, query, variant }: {
  countryCode: string
  query?: string
  variant?: "sidebar"
}) {
  const isSidebar = variant === "sidebar"

  return (
    <Form
      action={`/${countryCode}/search`}
      role="search"
      aria-label={isSidebar ? "Пошук у бічній панелі" : query === undefined ? "Пошук у шапці" : "Пошук у каталозі"}
      className={`flex min-w-0 items-stretch rounded-md border bg-white ${isSidebar ? "border-[#e7e7e7]" : "border-gray-300"}`}
    >
      <input
        key={query}
        type="search"
        name="q"
        aria-label="Назва товару або артикул"
        placeholder={isSidebar ? "Пошук…" : "Назва товару або артикул"}
        defaultValue={query}
        className="min-w-0 flex-1 rounded-l-md px-3 py-2 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0155b5] focus-visible:outline-offset-[-2px]"
      />
      <button
        type="submit"
        aria-label="Знайти"
        className={`flex items-center justify-center rounded-r-md text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0155b5] ${isSidebar ? "min-h-[54px] min-w-14 bg-[#222529] hover:bg-[#34383d]" : "min-h-11 min-w-11 bg-[#0155b5] hover:bg-[#014a9c]"}`}
      >
        <MagnifyingGlass aria-hidden="true" />
      </button>
    </Form>
  )
}
