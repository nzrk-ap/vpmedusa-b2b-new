import type { HttpTypes } from "@medusajs/types"
import { medusaCategoryLinks } from "@lib/data/catalog-navigation"
import Breadcrumbs from "@modules/common/components/breadcrumbs"
import CategorySidebar from "@modules/categories/components/category-sidebar"
import type { ListingOptions } from "@modules/store/components/listing-query"
import BaseProductsTemplate from "@modules/store/templates/base-products-template"

export default function CategoryTemplate({ countryCode, category, allCategories, listing }: {
  countryCode: string
  category: HttpTypes.StoreProductCategory
  allCategories: HttpTypes.StoreProductCategory[]
  listing: ListingOptions
}) {
  const categories = new Map(
    [...allCategories, category, ...(category.category_children ?? [])].map(item => [item.id, item])
  )

  return (
    <BaseProductsTemplate
      countryCode={countryCode}
      categoryId={category.id}
      listing={listing}
      title={category.name}
      breadcrumb={<Breadcrumbs category={category} allCategories={allCategories} />}
      sidebar={<CategorySidebar categories={medusaCategoryLinks([...categories.values()])} countryCode={countryCode} currentKey={category.id} />}
    />
  )
}
