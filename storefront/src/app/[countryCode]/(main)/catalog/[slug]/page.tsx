import { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  getStrapiCategoryBySlug,
  getStrapiProductSkusByCategoryTree,
  getStrapiCategories,
  getStrapiProductsBySkus,
} from "@lib/data/strapi"
import { computeCategoryFacets, filterSkusByFacets } from "@lib/util/facets"
import { getRegion } from "@lib/data/regions"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import CategoryFilters from "@modules/categories/components/category-filters"
import CatalogBreadcrumb from "@modules/categories/components/catalog-breadcrumb"
import QuickFacetFilters from "@modules/categories/components/quick-facet-filters"
import ViewModeControl from "@modules/categories/components/view-mode-control"
import SortSelect from "@modules/categories/components/sort-select"
import PageSizeSelect from "@modules/categories/components/page-size-select"

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

type Props = {
  params: Promise<{ countryCode: string; slug: string }>
  searchParams: Promise<{
    page?: string
    limit?: string
    sortBy?: string
    view?: "grid" | "list" | "price"
    type?: string
    series?: string
    brand?: string
    color?: string
    protection?: string
  }>
}

export async function generateStaticParams() {
  const cats = await getStrapiCategories()
  const countryCodes = ["ua"]
  return cats.flatMap((c) =>
    countryCodes.map((cc) => ({ countryCode: cc, slug: c.slug }))
  )
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params
  const cat = await getStrapiCategoryBySlug(slug)
  if (!cat) return { title: "Категорія не знайдена" }
  return {
    title: `${cat.name} | Electrica Shop`,
    description: `Купити ${cat.name} в інтернет-магазині Electrica Shop`,
  }
}

export default async function CategoryPage(props: Props) {
  const { countryCode, slug } = await props.params
  const searchParams = await props.searchParams

  const region = await getRegion(countryCode)
  if (!region) notFound()

  const category = await getStrapiCategoryBySlug(slug)
  if (!category) notFound()

  // Отримуємо всі категорії для хлібних крихт (дропдауни дерева категорій)
  const allCategories = await getStrapiCategories()

  // SKU товарів цієї категорії ТА всіх її підкатегорій (бренд, серія, тип...) зі Strapi
  const allSkus = await getStrapiProductSkusByCategoryTree(slug, allCategories)

  // Контент товарів (для фасетів і фільтрації) — один батч-запит на всі SKU категорії
  const strapiMap = await getStrapiProductsBySkus(allSkus)

  // Лічильники по кожному фільтру рахуємо від ПОВНОГО набору (до фільтрації),
  // щоб чекбокси завжди показували "скільки додасться", а не "скільки лишилось"
  const facets = computeCategoryFacets(allSkus, strapiMap)

  const activeFilters = {
    type: searchParams.type ? searchParams.type.split(",").filter(Boolean) : [],
    series: searchParams.series ? searchParams.series.split(",").filter(Boolean) : [],
    brand: searchParams.brand ? searchParams.brand.split(",").filter(Boolean) : [],
    color: searchParams.color ? searchParams.color.split(",").filter(Boolean) : [],
    ip_protection: searchParams.protection ? searchParams.protection.split(",").filter(Boolean) : [],
  }

  const skus = filterSkusByFacets(allSkus, strapiMap, activeFilters)

  const page = Number(searchParams.page) || 1
  const limit = Number(searchParams.limit) || 12
  const viewMode = searchParams.view || "grid"

  return (
    <div className="porto-container py-8">
      {/* Breadcrumb — каскадні дропдауни по дереву Strapi-категорій */}
      <CatalogBreadcrumb allCategories={allCategories} currentSlug={slug} />

      {/* Швидкі фільтри одразу під крихтами: Тип виробу + Колір (з кружечком) */}
      <QuickFacetFilters typeOptions={facets.type} colorOptions={facets.color} />

      <div className="flex gap-8">
        {/* Sidebar з фільтрами (дерево категорій прибрано — навігація тепер лише через хлібні крихти) */}
        <aside className="w-64 shrink-0">
          <CategoryFilters facets={facets} />
        </aside>

        {/* Список товарів */}
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold uppercase mb-4 tracking-wide text-gray-800">{category.name}</h1>

          <div className="flex items-center justify-between border-b border-ui-border-base pb-4 mb-6">
            <div className="flex items-center gap-4">
              <ViewModeControl currentView={viewMode as "grid" | "list" | "price"} />
              <span className="text-xs text-gray-400">
                {skus.length} {skus.length === 1 ? "товар" : "товарів"}
              </span>
            </div>
            <div className="flex items-center gap-x-6">
              <SortSelect sortBy={searchParams.sortBy || "created_at"} />
              <PageSizeSelect limit={limit} />
            </div>
          </div>

          {skus.length === 0 ? (
            <div className="py-20 text-center border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-gray-500">
                {allSkus.length === 0
                  ? "У цій категорії поки немає товарів"
                  : "Жоден товар не відповідає обраним фільтрам"}
              </p>
            </div>
          ) : (
            <PaginatedProducts
              sortBy={searchParams.sortBy as any}
              page={page}
              countryCode={countryCode}
              skus={skus}
              limit={limit}
              viewMode={viewMode as "grid" | "list" | "price"}
            />
          )}
        </div>
      </div>
    </div>
  )
}
