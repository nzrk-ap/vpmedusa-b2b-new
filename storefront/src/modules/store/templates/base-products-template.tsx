import { Suspense, type ReactNode } from "react"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import ProductToolbar from "@modules/store/components/product-toolbar"
import type { ListingOptions } from "@modules/store/components/listing-query"
import CatalogLayout from "./catalog-layout"
import PaginatedProducts from "./paginated-products"

export default function BaseProductsTemplate({ countryCode, listing, title, breadcrumb, sidebar, categoryId, collectionId }: {
  countryCode: string
  listing: ListingOptions
  title: string
  breadcrumb?: ReactNode
  sidebar?: ReactNode
  categoryId?: string
  collectionId?: string
}) {
  const { page, limit, sortBy, viewMode } = listing
  return (
    <CatalogLayout title={title} breadcrumb={breadcrumb} sidebar={sidebar}
      toolbar={<ProductToolbar sortBy={sortBy} limit={limit} currentView={viewMode} />}
    >
      <Suspense key={JSON.stringify([page, limit, sortBy, viewMode])} fallback={<SkeletonProductGrid />}>
        <PaginatedProducts {...listing} countryCode={countryCode} categoryId={categoryId} collectionId={collectionId} />
      </Suspense>
    </CatalogLayout>
  )
}
