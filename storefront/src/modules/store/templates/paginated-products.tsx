import { listProducts, listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { enrichProductsWithStrapi } from "@lib/data/strapi"
import { getProductPrice } from "@lib/util/get-product-price"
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
  skus,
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
  skus?: string[]
  countryCode: string
  viewMode?: "grid" | "list" | "price"
  limit?: number
}) {
  const pageNumber = Number(page) || 1
  const region = await getRegion(countryCode)
  if (!region) return null

  let products: any[] = []
  let count = 0
  let totalPages = 0
  let mergedProducts: any[] = []
  let loadError: string | null = null

  try {
    if (skus && skus.length > 0) {
      const { response } = await listProducts({
        countryCode,
        queryParams: {
          limit: 100,
          fields: "*variants,*variants.prices,*variants.calculated_price,+variants.inventory_quantity",
        } as any,
      })
      let filtered = response.products.filter((product) =>
        product.variants?.some((variant) => skus.includes(variant.sku || ""))
      )

      if (sortBy === "price_asc" || sortBy === "price_desc") {
        const priceOf = (product: any) => {
          const variant = product.variants?.[0]
          if (!variant) return Number.POSITIVE_INFINITY
          const price = getProductPrice({ product, variantId: variant.id })
          return price.cheapestPrice?.calculated_price_number ?? Number.POSITIVE_INFINITY
        }
        filtered = [...filtered].sort((a, b) =>
          sortBy === "price_asc" ? priceOf(a) - priceOf(b) : priceOf(b) - priceOf(a)
        )
      }

      count = filtered.length
      const start = (pageNumber - 1) * limit
      products = filtered.slice(start, start + limit)
    } else {
      const queryParams: any = { limit }
      if (categoryId) queryParams["category_id"] = categoryId
      if (collectionId) queryParams["collection_id"] = collectionId
      if (typeId) queryParams["type_id"] = typeId
      if (tagId) queryParams["tag_id"] = tagId
      if (id) queryParams["id"] = id

      const { response } = await listProductsWithSort({
        page: pageNumber,
        queryParams,
        sortBy,
        countryCode,
      })
      products = response.products
      count = response.count
    }

    totalPages = Math.ceil(count / limit)

    if (products.length > 0) {
      const enrichedProducts = await enrichProductsWithStrapi(products)
      mergedProducts = enrichedProducts.map(({ strapiContent, ...product }) => ({
        ...product,
        thumbnail: strapiContent?.imageUrl || product.thumbnail,
        title: strapiContent?.name || product.title,
        metadata: {
          ...product.metadata,
          strapi_image_url: strapiContent?.imageUrl || null,
          strapi_brand: strapiContent?.brand || null,
          strapi_series: strapiContent?.series || null,
          strapi_short_description: strapiContent?.short_description || null,
          strapi_categories:
            strapiContent?.categories?.map((category) => category.name).join(", ") || null,
        },
      }))
    }
  } catch (error) {
    console.error(
      "PAGINATED PRODUCTS ERROR:",
      error instanceof Error ? error.message : error
    )
    loadError = error instanceof Error ? error.message : String(error)
  }

  if (loadError !== null) {
    return (
      <div className="py-20 text-center border-2 border-dashed border-red-200 bg-red-50 rounded-lg">
        <p className="text-red-600 font-bold uppercase">Помилка завантаження товарів</p>
        <p className="text-sm text-red-400 mt-2">{loadError}</p>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="py-20 text-center border-2 border-dashed border-gray-200 rounded-lg">
        <p className="text-gray-500 font-medium">У цій категорії поки немає товарів</p>
      </div>
    )
  }

  const listClassName =
    viewMode === "grid"
      ? "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 w-full"
      : viewMode === "price"
      ? "flex flex-col w-full border-t border-ui-border-base"
      : "flex flex-col w-full gap-y-4"

  return (
    <>
      <ul className={listClassName}>
        {mergedProducts.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product as any} region={region} viewMode={viewMode} />
          </li>
        ))}
      </ul>

      {totalPages > 1 && (
        <div className="mt-12 flex justify-center">
          <Pagination
            data-testid="product-pagination"
            page={pageNumber}
            totalPages={totalPages}
          />
        </div>
      )}
    </>
  )
}
