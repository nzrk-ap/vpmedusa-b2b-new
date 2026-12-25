import { Suspense } from "react"
import type { HttpTypes } from "@medusajs/types"
import type { CatalogCategoryLink } from "@lib/data/catalog-navigation"
import type { StrapiCategory } from "@lib/data/strapi"
import CategorySidebar from "@modules/categories/components/category-sidebar"
import ImageGallery from "@modules/products/components/image-gallery"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import ProductBreadcrumb from "@modules/products/components/product-breadcrumb"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import ProductActionsWrapper from "./product-actions-wrapper"

export default function ProductTemplate({ product, region, countryCode, images, thumbnail, allCategories, leafSlug, categoryLinks }: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: string[]
  thumbnail?: string
  allCategories: StrapiCategory[]
  leafSlug: string | null
  categoryLinks: CatalogCategoryLink[]
}) {
  const hasCategories = categoryLinks.some(category => category.parentKey === null)
  const currentCategory = categoryLinks.find(category => category.href === `/catalog/${leafSlug}`)
    ?? categoryLinks.find(category => product.categories?.some(item => category.href === `/categories/${item.handle}`))
  return (
    <div className="porto-container py-6 md:py-8">
      <ProductBreadcrumb allCategories={allCategories} leafSlug={leafSlug} productTitle={product.title} />
      <div className={hasCategories ? "grid items-start gap-6 md:grid-cols-[minmax(12rem,min(28%,20rem))_minmax(0,1fr)] md:gap-8" : "min-w-0"}>
        {hasCategories && (
          <CategorySidebar categories={categoryLinks} countryCode={countryCode} currentKey={currentCategory?.key} />
        )}
        <div className="min-w-0" data-testid="product-container">
          <h1 className="mb-5 text-2xl font-bold leading-tight [overflow-wrap:anywhere] md:text-3xl" data-testid="product-title">
            {product.title}
          </h1>
          <div className={`grid items-start gap-5 ${hasCategories ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]" : "md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"}`}>
            <ImageGallery key={product.id} images={images} thumbnail={thumbnail} title={product.title} />
            <div className="min-w-0 space-y-5 rounded-md border border-gray-200 p-4 md:p-5">
              <ProductInfo product={product} />
              <ProductOnboardingCta />
              <Suspense fallback={<p role="status" className="text-sm text-gray-600">Завантажуємо ціну та наявність…</p>}>
                <ProductActionsWrapper id={product.id} region={region} />
              </Suspense>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-200 pt-5">
            <ProductTabs product={product} />
          </div>
          <div className="my-12" data-testid="related-products-container">
            <Suspense fallback={<SkeletonRelatedProducts />}>
              <RelatedProducts product={product} countryCode={countryCode} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}
