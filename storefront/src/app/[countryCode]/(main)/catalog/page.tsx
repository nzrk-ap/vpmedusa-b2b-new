import { getCatalogNavigation } from "@lib/data/catalog-navigation"
import CatalogBreadcrumb from "@modules/categories/components/catalog-breadcrumb"
import CategorySidebar from "@modules/categories/components/category-sidebar"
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
  const [{ countryCode }, query, { strapiCategories, links }] = await Promise.all([params, searchParams, getCatalogNavigation()])
  return (
    <BaseProductsTemplate countryCode={countryCode} listing={readListingQuery(query)} title="Каталог товарів"
      breadcrumb={<CatalogBreadcrumb allCategories={strapiCategories} rootLinks={links} />}
      sidebar={<CategorySidebar categories={links} countryCode={countryCode} />}
    />
  )
}
