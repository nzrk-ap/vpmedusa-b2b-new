import { searchProducts } from "@lib/search-client"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import StorefrontSearchForm from "@modules/common/components/storefront-search-form"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Пошук | ЕлектроПро" }

export default async function SearchPage({ params, searchParams }: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const [{ countryCode }, { q }] = await Promise.all([params, searchParams])
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? ""
  const results = query.length >= 3 ? await searchProducts(query) : []

  return (
    <section className="content-container py-8 md:py-12">
      <h1 className="mb-4 text-2xl font-bold md:text-3xl">Пошук товарів</h1>
      <div className="max-w-2xl">
        <StorefrontSearchForm countryCode={countryCode} query={query} />
      </div>
      <div className="mt-6">
        {query.length < 3 ? (
          <p>Введіть щонайменше три символи.</p>
        ) : results === null ? (
          <p role="alert">Пошук тимчасово недоступний. Спробуйте пізніше.</p>
        ) : results.length === 0 ? (
          <p>За вашим запитом товарів не знайдено.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(product => (
              <li key={product.id} className="min-w-0 break-words rounded-md border border-gray-200 p-4">
                <h2 className="font-semibold">
                  {product.handle ? (
                    <LocalizedClientLink href={`/products/${encodeURIComponent(product.handle)}`} className="text-[#0155b5] hover:underline">
                      {product.title}
                    </LocalizedClientLink>
                  ) : product.title}
                </h2>
                {product.description && <p className="mt-2 line-clamp-3 text-sm text-gray-700">{product.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
