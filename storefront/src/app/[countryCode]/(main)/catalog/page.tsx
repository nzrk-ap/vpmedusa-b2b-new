import { getStrapiCategories } from "@lib/data/strapi"
import CatalogBreadcrumb from "@modules/categories/components/catalog-breadcrumb"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CatalogSidebar from "@modules/store/components/catalog-sidebar"
import { readListingQuery, type ListingQuery } from "@modules/store/components/listing-query"
import BaseProductsTemplate from "@modules/store/templates/base-products-template"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Каталог | Магазин",
  description: "Огляд усіх товарів нашого каталогу.",
}

export default async function CatalogPage({ params, searchParams }: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<ListingQuery>
}) {
  const [{ countryCode }, query, categories] = await Promise.all([params, searchParams, getStrapiCategories()])
  const roots = categories.filter(category => category.slug && !category.parent && category.slug !== "asfora")

  return (
    <BaseProductsTemplate countryCode={countryCode} listing={readListingQuery(query)} title="Каталог товарів"
      breadcrumb={<CatalogBreadcrumb allCategories={categories} />}
      sidebar={roots.length > 0 && (
        <CatalogSidebar label="Категорії">
          <ul className="space-y-2 break-words">
            {roots.map(category => (
              <li key={category.slug}>
                <LocalizedClientLink href={`/catalog/${category.slug}`} className="text-sm text-[#0155b5] hover:underline">
                  {category.name}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </CatalogSidebar>
      )}
    />
  )
}
