import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { enrichProductsWithStrapi, type StrapiProductContent } from "@lib/data/strapi"
import type { HttpTypes } from "@medusajs/types"
import ProductPreview from "@modules/products/components/product-preview"
import { Pagination } from "@modules/store/components/pagination"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

export default async function PaginatedProducts({
  sortBy,
  page,
  categoryId,
  collectionId,
  typeId,
  tagId,
  id,
  countryCode,
  viewMode = "grid",
  limit = 12,
}: {
  sortBy?: SortOptions
  page: number
  categoryId?: string
  collectionId?: string
  typeId?: string
  tagId?: string
  id?: string
  countryCode: string
  viewMode?: "grid" | "list" | "price"
  limit?: number
}) {
  const pageNumber = Number(page) || 1
  const region = await getRegion(countryCode)
  if (!region) return null

  const queryParams: HttpTypes.StoreProductListParams = { limit }
  if (categoryId) queryParams.category_id = categoryId
  if (collectionId) queryParams.collection_id = collectionId
  if (typeId) queryParams.type_id = typeId
  if (tagId) queryParams.tag_id = tagId
  if (id) queryParams.id = id

  const result = await listProductsWithSort({
    page: pageNumber,
    queryParams,
    sortBy,
    countryCode,
  }).then(async ({ response }) => ({
    products: await enrichProductsWithStrapi(response.products),
    count: response.count,
  })).catch(error => {
    console.error("PAGINATED PRODUCTS ERROR:", error)
    return null
  })

  if (!result) return <ProductResultsError />

  return <ProductResults {...result} region={region} page={pageNumber} limit={limit} viewMode={viewMode} />
}

export function ProductResultsError() {
  return (
    <div role="alert" className="rounded-lg border-2 border-dashed border-red-200 bg-red-50 py-20 text-center">
      <p className="font-bold text-red-600">Помилка завантаження товарів</p>
    </div>
  )
}

export function ProductResults({
  products,
  count,
  region,
  page,
  limit,
  viewMode,
  showMissingPage = false,
}: {
  products: (HttpTypes.StoreProduct & { strapiContent: StrapiProductContent | null })[]
  count: number
  region: HttpTypes.StoreRegion
  page: number
  limit: number
  viewMode: "grid" | "list" | "price"
  showMissingPage?: boolean
}) {
  const totalPages = Math.ceil(count / limit)
  const missingPage = showMissingPage && count > 0 && page > totalPages

  const listClassName =
    viewMode === "grid"
      ? "grid w-full grid-cols-2 gap-3 small:grid-cols-3 small:gap-5"
      : viewMode === "price"
      ? "flex flex-col w-full border-t border-ui-border-base"
      : "flex flex-col w-full gap-y-4"

  return (
    <>
      {products.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-200 py-20 text-center">
          <p className="font-medium text-gray-500">
            {missingPage ? "На цій сторінці немає товарів" : "У цій категорії поки немає товарів"}
          </p>
        </div>
      ) : (
        <ul className={listClassName} data-testid="catalog-results" data-view={viewMode}>
          {products.map(({ strapiContent, ...product }) => (
            <li key={product.id} className="min-w-0">
              <ProductPreview region={region} viewMode={viewMode} product={{
                ...product,
                thumbnail: strapiContent?.imageUrl || product.thumbnail,
                title: strapiContent?.name || product.title,
                metadata: {
                  ...product.metadata,
                  strapi_image_url: strapiContent?.imageUrl || null,
                  strapi_brand: strapiContent?.brand || null,
                  strapi_series: strapiContent?.series || null,
                  strapi_short_description: strapiContent?.short_description || null,
                  strapi_categories: strapiContent?.categories.map(category => category.name).join(", ") || null,
                },
              }} />
            </li>
          ))}
        </ul>
      )}

      {(missingPage || (products.length > 0 && totalPages > 1)) && (
        <div className="mt-12 flex justify-center">
          <Pagination
            data-testid="product-pagination"
            page={page}
            totalPages={totalPages}
          />
        </div>
      )}
    </>
  )
}
