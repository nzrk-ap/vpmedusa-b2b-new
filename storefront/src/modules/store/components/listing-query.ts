import type { SortOptions } from "./refinement-list/sort-products"

export type ListingQuery = {
  page?: string | string[]
  limit?: string | string[]
  sortBy?: string | string[]
  view?: string | string[]
}

export type ListingOptions = {
  page: number
  limit: number
  sortBy: SortOptions
  viewMode: "grid" | "list" | "price"
}

export function readListingQuery(query: ListingQuery): ListingOptions {
  const page = Number(query.page)
  const limit = Number(query.limit)
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    limit: [12, 24, 48].includes(limit) ? limit : 12,
    sortBy: query.sortBy === "price_asc" || query.sortBy === "price_desc" ? query.sortBy : "created_at",
    viewMode: query.view === "list" || query.view === "price" ? query.view : "grid",
  }
}
