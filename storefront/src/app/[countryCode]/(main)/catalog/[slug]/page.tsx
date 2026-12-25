import { Metadata } from "next"
import { notFound } from "next/navigation"
import { strapiCategoryLinks } from "@lib/data/catalog-navigation"
import {
  getStrapiCategoryBySlug,
  getStrapiProductSkusByCategoryTree,
  getStrapiCategories,
  getStrapiProductsBySkus,
} from "@lib/data/strapi"
import { computeCategoryFacets, filterSkusByFacets } from "@lib/util/facets"
import { getRegion } from "@lib/data/regions"
import { listCategoryProducts } from "@lib/data/products"
import { ProductResults, ProductResultsError } from "@modules/store/templates/paginated-products"
import CategoryFilters from "@modules/categories/components/category-filters"
import CatalogBreadcrumb from "@modules/categories/components/catalog-breadcrumb"
import CategorySidebar from "@modules/categories/components/category-sidebar"
import CatalogLayout from "@modules/store/templates/catalog-layout"
import CatalogSidebar from "@modules/store/components/catalog-sidebar"
import ProductToolbar from "@modules/store/components/product-toolbar"
import { readListingQuery, type ListingQuery } from "@modules/store/components/listing-query"

type Props = {
  params: Promise<{ countryCode: string; slug: string }>
  searchParams: Promise<ListingQuery & {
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

  const catalogData = await (async () => {
    const allCategories = await getStrapiCategories(true)
    const allSkus = await getStrapiProductSkusByCategoryTree(slug, allCategories)
    const strapiMap = await getStrapiProductsBySkus(allSkus, true)
    return { allCategories, allSkus, strapiMap }
  })().catch(error => {
    console.error("STRAPI CATEGORY ERROR:", error)
    return null
  })
  if (!catalogData) return <div className="porto-container py-8"><ProductResultsError /></div>

  const { allCategories, allSkus, strapiMap } = catalogData
  const facets = computeCategoryFacets(allSkus, strapiMap)

  const activeFilters = {
    type: searchParams.type ? searchParams.type.split(",").filter(Boolean) : [],
    series: searchParams.series ? searchParams.series.split(",").filter(Boolean) : [],
    brand: searchParams.brand ? searchParams.brand.split(",").filter(Boolean) : [],
    color: searchParams.color ? searchParams.color.split(",").filter(Boolean) : [],
    ip_protection: searchParams.protection ? searchParams.protection.split(",").filter(Boolean) : [],
  }

  const skus = filterSkusByFacets(allSkus, strapiMap, activeFilters)
  const selectedSkus = new Set(skus)

  const { page, limit, sortBy, viewMode } = readListingQuery(searchParams)
  const results = await listCategoryProducts({ skus, countryCode, sortBy, page, limit }).catch(error => {
    console.error("MEDUSA CATEGORY PRODUCTS ERROR:", error)
    return null
  })

  return (
    <CatalogLayout
      title={category.name}
      breadcrumb={<CatalogBreadcrumb allCategories={allCategories} currentSlug={slug} />}
      sidebar={
        <div className="min-w-0 space-y-4 md:space-y-8">
          <CategorySidebar categories={strapiCategoryLinks(allCategories)} countryCode={countryCode} currentKey={slug} />
          {Object.values(facets).some(options => options.length > 0) && (
            <CatalogSidebar label="Фільтри"><CategoryFilters facets={facets} /></CatalogSidebar>
          )}
        </div>
      }
      toolbar={<ProductToolbar
        currentView={viewMode}
        sortBy={sortBy}
        limit={limit}
        count={results?.count}
      />}
    >
      {!results ? <ProductResultsError /> : skus.length === 0 ? (
        <div className="py-20 text-center border-2 border-dashed border-gray-200 rounded-lg">
          <p className="text-gray-500">
            {allSkus.length === 0
              ? "У цій категорії поки немає товарів"
              : "Жоден товар не відповідає обраним фільтрам"}
          </p>
        </div>
      ) : (
        <ProductResults
          products={results.products.map(product => {
            const sku = product.variants?.find(
              variant => variant.sku && selectedSkus.has(variant.sku) && strapiMap[variant.sku]
            )?.sku
            return { ...product, strapiContent: sku ? strapiMap[sku] : null }
          })}
          count={results.count}
          page={page}
          region={region}
          limit={limit}
          viewMode={viewMode}
          showMissingPage
        />
      )}
    </CatalogLayout>
  )
}
