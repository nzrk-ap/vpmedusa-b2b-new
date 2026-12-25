import type { CatalogCategoryLink } from "@lib/data/catalog-navigation"
import StorefrontSearchForm from "@modules/common/components/storefront-search-form"
import CatalogSidebar from "@modules/store/components/catalog-sidebar"
import CategoryTree from "./category-tree"

export default function CategorySidebar({ categories, countryCode, currentKey }: {
  categories: CatalogCategoryLink[]
  countryCode: string
  currentKey?: string
}) {
  const roots = categories.filter(category => category.parentKey === null)

  return (
    <div className="min-w-0 space-y-4 md:space-y-10">
      <StorefrontSearchForm countryCode={countryCode} variant="sidebar" />
      {roots.length > 0 && (
        <CatalogSidebar label="Категорії" variant="navigation">
          <nav aria-label="Категорії каталогу">
            <CategoryTree key={currentKey} categories={categories} roots={roots} currentKey={currentKey} />
          </nav>
        </CatalogSidebar>
      )}
      {roots.length === 0 && <p className="text-sm text-gray-600">Категорії наразі недоступні.</p>}
    </div>
  )
}
