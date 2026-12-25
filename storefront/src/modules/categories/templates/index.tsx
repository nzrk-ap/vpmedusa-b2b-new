import type { HttpTypes } from "@medusajs/types"
import Breadcrumbs from "@modules/common/components/breadcrumbs"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CatalogSidebar from "@modules/store/components/catalog-sidebar"
import type { ListingOptions } from "@modules/store/components/listing-query"
import BaseProductsTemplate from "@modules/store/templates/base-products-template"

export default function CategoryTemplate({ countryCode, category, allCategories, listing }: {
  countryCode: string
  category: HttpTypes.StoreProductCategory
  allCategories: HttpTypes.StoreProductCategory[]
  listing: ListingOptions
}) {
  const links = category.category_children?.length
    ? category.category_children
    : allCategories.filter(item => !item.parent_category_id && item.id !== category.id)

  return (
    <BaseProductsTemplate
      countryCode={countryCode}
      categoryId={category.id}
      listing={listing}
      title={category.name}
      breadcrumb={<Breadcrumbs category={category} allCategories={allCategories} />}
      sidebar={links.length > 0 && (
        <CatalogSidebar label="Категорії">
          <ul className="space-y-2 break-words">
            {links.map(item => (
              <li key={item.id}>
                <LocalizedClientLink href={`/categories/${item.handle}`} className="text-sm text-[#0155b5] hover:underline">
                  {item.name}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </CatalogSidebar>
      )}
    />
  )
}
