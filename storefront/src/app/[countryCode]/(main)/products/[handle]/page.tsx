import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCatalogNavigation } from "@lib/data/catalog-navigation"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import ProductTemplate from "@modules/products/templates"
import { getStrapiProductBySku, getCategorySlugForSku } from "@lib/data/strapi"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
}

function isImageUrl(url: string | null | undefined): url is string {
  return !!url && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url))
}

export async function generateStaticParams() {
  try {
    const countryCodes = await listRegions().then((regions) =>
      regions?.map((r) => r.countries?.map((c) => c.iso_2)).flat()
    )
    if (!countryCodes) return []

    const promises = countryCodes.map(async (country) => {
      const { response } = await listProducts({
        countryCode: country as string,
        queryParams: { limit: 100, fields: "handle" },
      })
      return { country, products: response.products }
    })

    const countryProducts = await Promise.all(promises)
    return countryProducts
      .flatMap((countryData) =>
        countryData.products.map((product) => ({
          countryCode: countryData.country as string,
          handle: product.handle,
        }))
      )
      .filter((param) => param.handle)
  } catch {
    return []
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const product = await listProducts({
    countryCode: params.countryCode,
    queryParams: { handle: params.handle },
  }).then(({ response }) => response.products[0])
  if (!product) return { title: "Product Not Found" }

  const sku = product.variants?.[0]?.sku
  const strapiContent = sku ? await getStrapiProductBySku(sku) : null

  return {
    title: `${strapiContent?.name || product.title} | ЕлектроПро`,
    description: strapiContent?.short_description || strapiContent?.description || product.description || undefined,
  }
}

export default async function ProductPage(props: Props) {
  const params = await props.params
  const region = await getRegion(params.countryCode)
  if (!region) notFound()

  const { response } = await listProducts({
    countryCode: params.countryCode,
    queryParams: { handle: params.handle },
    includeCategories: true,
  })

  const product = response.products[0]
  if (!product) notFound()

  // Отримуємо контент зі Strapi за SKU першого варіанта
  const sku = product.variants?.[0]?.sku
  const strapiContent = sku ? await getStrapiProductBySku(sku) : null

  // Категорії — для хлібних крихт (реальний клікабельний шлях) і лівого сайдбару.
  // leafSlug шукаємо ЗВОРОТНІМ пошуком через категорії (categories -> products),
  // бо populate=categories з боку товару в Strapi 5 мовчки не повертає дані
  // (та сама manyToMany-асиметрія, що й з фільтрами).
  const { strapiCategories, links } = await getCatalogNavigation()
  const leafSlug = sku && strapiCategories.length ? await getCategorySlugForSku(sku) : null

  const images = [...new Set([strapiContent?.imageUrl, ...(product.images ?? []).map(image => image.url)].filter(isImageUrl))]
  const thumbnail = isImageUrl(product.thumbnail) ? product.thumbnail : undefined

  // Передаємо strapiContent в продукт через metadata для доступу в компонентах
  const enrichedProduct = {
    ...product,
    // Якщо є опис зі Strapi — підміняємо (Medusa може мати пустий)
    description: strapiContent?.description || product.description,
    title: strapiContent?.name || product.title,
    metadata: {
      ...product.metadata,
      strapi_image_url: strapiContent?.imageUrl || null,
      strapi_short_description: strapiContent?.short_description || null,
      strapi_brand: strapiContent?.brand || null,
      strapi_series: strapiContent?.series || null,
      strapi_color: strapiContent?.color || null,
      strapi_ip_protection: strapiContent?.ip_protection || null,
      strapi_categories: strapiContent?.categories?.map(c => c.name).join(", ") || null,
    },
  }

  return (
    <ProductTemplate
      product={enrichedProduct}
      region={region}
      countryCode={params.countryCode}
      images={images}
      thumbnail={thumbnail}
      allCategories={strapiCategories}
      leafSlug={leafSlug}
      categoryLinks={links}
    />
  )
}
