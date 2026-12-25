"use server"

import { sdk } from "@lib/config"
import { sortProducts } from "@lib/util/sort-products"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { getAuthHeaders, getCacheOptions } from "./cookies"
import { getRegion, retrieveRegion } from "./regions"

export const listProducts = async ({
  pageParam = 1,
  queryParams,
  countryCode,
  regionId,
  includeCategories = false,
}: {
  pageParam?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
  countryCode?: string
  regionId?: string
  includeCategories?: boolean
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
}> => {
  if (!countryCode && !regionId) {
    throw new Error("Country code or region ID is required")
  }

  const limit = queryParams?.limit || 12
  const _pageParam = Math.max(pageParam, 1)
  const offset = _pageParam === 1 ? 0 : (_pageParam - 1) * limit

  let region: HttpTypes.StoreRegion | undefined | null

  if (countryCode) {
    region = await getRegion(countryCode)
  } else {
    region = await retrieveRegion(regionId!)
  }

  if (!region) {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
    }
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("products")),
  }

  return sdk.client
    .fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
      `/store/products`,
      {
        method: "GET",
        query: {
          limit,
          offset,
          region_id: region?.id,
          fields:
            `*variants.calculated_price,+variants.inventory_quantity,*variants.images,+metadata,+tags${includeCategories ? ",*categories" : ""}`,
          ...queryParams,
        },
        headers,
        next,
        cache: "force-cache",
      }
    )
    .then(({ products, count }) => {
      const nextPage = count > offset + limit ? pageParam + 1 : null

      return {
        response: {
          products,
          count,
        },
        nextPage: nextPage,
        queryParams,
      }
    })
}

/**
 * This will fetch 100 products to the Next.js cache and sort them based on the sortBy parameter.
 * It will then return the paginated products based on the page and limit parameters.
 */
export const listProductsWithSort = async ({
  page = 0,
  queryParams,
  sortBy = "created_at",
  countryCode,
}: {
  page?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
  sortBy?: SortOptions
  countryCode: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
}> => {
  const limit = queryParams?.limit || 12

  const {
    response: { products, count },
  } = await listProducts({
    pageParam: 0,
    queryParams: {
      ...queryParams,
      limit: 100,
    },
    countryCode,
  })

  const sortedProducts = sortProducts(products, sortBy)

  const pageParam = (page - 1) * limit

  const nextPage = count > pageParam + limit ? pageParam + limit : null

  const paginatedProducts = sortedProducts.slice(pageParam, pageParam + limit)

  return {
    response: {
      products: paginatedProducts,
      count,
    },
    nextPage,
    queryParams,
  }
}

export async function listCategoryProducts({
  skus,
  countryCode,
  sortBy,
  page,
  limit,
}: {
  skus: string[]
  countryCode: string
  sortBy: SortOptions
  page: number
  limit: number
}) {
  const remaining = new Set(skus)
  const matches = new Map<string, HttpTypes.StoreProduct>()
  const batchSize = 100
  let pageParam: number | null = 1

  while (remaining.size && pageParam !== null) {
    const { response, nextPage } = await listProducts({
      countryCode,
      pageParam,
      queryParams: { limit: batchSize, order: "id" },
    })

    if (response.products.length < Math.min(batchSize, response.count - (pageParam - 1) * batchSize)) {
      throw new Error("Medusa returned an incomplete product page")
    }

    for (const product of response.products) {
      let matched = false
      for (const variant of product.variants ?? []) {
        if (variant.sku && remaining.delete(variant.sku)) matched = true
      }
      if (matched) matches.set(product.id, product)
    }
    pageParam = nextPage
  }

  const products = [...matches.values()]
    .map(product => {
      const prices = (product.variants ?? [])
        .map(variant => variant.calculated_price?.calculated_amount)
        .filter((amount): amount is number => typeof amount === "number" && Number.isFinite(amount))
      return {
        product,
        price: prices.length ? Math.min(...prices) : null,
        createdAt: Date.parse(product.created_at ?? "") || 0,
      }
    })
    .sort((a, b) => {
      if (sortBy === "created_at") {
        return b.createdAt - a.createdAt || a.product.id.localeCompare(b.product.id)
      }
      if (a.price === null || b.price === null) {
        return Number(a.price === null) - Number(b.price === null) || a.product.id.localeCompare(b.product.id)
      }
      const priceDifference = sortBy === "price_asc" ? a.price - b.price : b.price - a.price
      return priceDifference || a.product.id.localeCompare(b.product.id)
    })

  const offset = (page - 1) * limit
  return {
    products: products.slice(offset, offset + limit).map(({ product }) => product),
    count: products.length,
  }
}
