import { MagnifyingGlass } from "@medusajs/icons"
import Form from "next/form"

export default function StorefrontSearchForm({ countryCode, query }: {
  countryCode: string
  query?: string
}) {
  return (
    <Form
      action={`/${countryCode}/search`}
      role="search"
      aria-label={query === undefined ? "Пошук у шапці" : "Пошук у каталозі"}
      className="flex min-w-0 items-stretch rounded-md border border-gray-300 bg-white"
    >
      <input
        key={query}
        type="search"
        name="q"
        aria-label="Назва товару або артикул"
        placeholder="Назва товару або артикул"
        defaultValue={query}
        className="min-w-0 flex-1 rounded-l-md px-3 py-2 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0155b5] focus-visible:outline-offset-[-2px]"
      />
      <button
        type="submit"
        aria-label="Знайти"
        className="flex min-h-11 min-w-11 items-center justify-center rounded-r-md bg-[#0155b5] text-white hover:bg-[#014a9c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0155b5]"
      >
        <MagnifyingGlass aria-hidden="true" />
      </button>
    </Form>
  )
}
