import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import ProductBreadcrumb from "@modules/products/components/product-breadcrumb"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import CategorySidebar from "@modules/categories/components/category-sidebar"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import type { StrapiCategory } from "@lib/data/strapi"

import ProductActionsWrapper from "./product-actions-wrapper"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
  allCategories: StrapiCategory[]
  leafSlug: string | null
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  images,
  allCategories,
  leafSlug,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <div className="porto-container py-8">
      {/* Хлібні крихти — Porto-стиль, той самий каскад дропдаунів, що й у каталозі */}
      <ProductBreadcrumb
        allCategories={allCategories}
        leafSlug={leafSlug}
        productTitle={product.title}
      />

      <div className="flex gap-8">
        {/* Лівий сайдбар — дерево категорій, як на shop-product-sidebar-left.html у Porto */}
        <aside className="w-64 shrink-0 hidden lg:block">
          <CategorySidebar categories={allCategories} currentSlug={leafSlug || ""} />
        </aside>

        <div className="flex-1 min-w-0">
          <div
            className="flex flex-col small:flex-row small:items-start relative"
            data-testid="product-container"
          >
            <div className="flex flex-col small:sticky small:top-48 small:py-0 small:max-w-[300px] w-full py-8 gap-y-6">
              <ProductInfo product={product} />
              <ProductTabs product={product} />
            </div>
            <div className="block w-full relative">
              <ImageGallery images={images} />
            </div>
            <div className="flex flex-col small:sticky small:top-48 small:py-0 small:max-w-[300px] w-full py-8 gap-y-12">
              <ProductOnboardingCta />
              <Suspense
                fallback={
                  <ProductActions
                    key={product.id}
                    disabled={true}
                    product={product}
                    region={region}
                  />
                }
              >
                <ProductActionsWrapper id={product.id} region={region} />
              </Suspense>
            </div>
          </div>

          <div className="my-16 small:my-32" data-testid="related-products-container">
            <Suspense fallback={<SkeletonRelatedProducts />}>
              <RelatedProducts product={product} countryCode={countryCode} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTemplate
