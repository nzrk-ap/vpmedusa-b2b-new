"use server"

const STRAPI_URL   = process.env.STRAPI_URL || "http://localhost:1337"
const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN || ""

export type StrapiCategory = {
  id: number
  documentId: string
  name: string
  slug: string
  imageUrl: string | null
  parent: { name: string; slug: string } | null
  children: { name: string; slug: string }[]
}

export type StrapiProductContent = {
  sku: string
  name: string
  short_description: string | null
  description: string | null
  brand: string | null
  series: string | null
  color: string | null
  ip_protection: string | null
  product_type: string | null
  imageUrl: string | null
  categories: { name: string; slug: string }[]
}

function mapStrapiImage(main_image: any): string | null {
  return main_image?.url || null
}

function mapStrapiProduct(item: any): StrapiProductContent {
  return {
    sku: item.sku,
    name: item.name,
    short_description: item.short_description || null,
    description: item.description || null,
    brand: item.brand || null,
    series: item.series || null,
    color: item.color || null,
    ip_protection: item.ip_protection || null,
    product_type: item.product_type || null,
    imageUrl: mapStrapiImage(item.main_image),
    categories: (item.categories || []).map((c: any) => ({
      name: c.name,
      slug: c.slug || "",
    })),
  }
}

async function strapiFetch(path: string) {
  try {
    const res = await fetch(`${STRAPI_URL}/api${path}`, {
      headers: {
        ...(STRAPI_TOKEN && { Authorization: `Bearer ${STRAPI_TOKEN}` }),
        "Content-Type": "application/json",
      },
      cache: "no-store",
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

async function strapiList<T>(path: string, pageSize: number): Promise<T[] | null> {
  const items: T[] = []
  let page = 1
  let pageCount = 1
  do {
    const result = await strapiFetch(
      `${path}&sort=id:asc&pagination[pageSize]=${pageSize}&pagination[page]=${page}`
    )
    if (!Array.isArray(result?.data)) return null
    items.push(...result.data)
    pageCount = result.meta?.pagination?.pageCount ?? 1
    page++
  } while (page <= pageCount)
  return items
}

function strapiInFilter(field: "slug" | "sku", values: string[]) {
  const params = new URLSearchParams()
  values.forEach((value, index) => params.set(`filters[${field}][$in][${index}]`, value))
  return params.toString()
}

// ─── CATEGORIES ──────────────────────────────────────────────────────────────

/**
 * Отримати всі категорії з деревом (parent + children).
 *
 * ТИМЧАСОВО: populate=image прибрано — поле "image" додане в схему,
 * але Strapi-контейнер ще не перезапущений і не бачить його, через що
 * populate=image валив запит з 400 і категорії зникали ВСЮДИ (сайдбар,
 * крихти). Як тільки перезапустиш Strapi (docker compose restart strapi),
 * поверни "&populate=image" в обидва запити нижче — і фото серій в
 * каруселі почнуть підтягуватись.
 */
export const getStrapiCategories = async (requireComplete = false): Promise<StrapiCategory[]> => {
  const rows = await strapiList<any>("/categories?populate=parent&populate=children", 100)
  if (!rows && requireComplete) throw new Error("Strapi category list unavailable")
  return (rows ?? []).map(c => ({
    id: c.id,
    documentId: c.documentId,
    name: c.name,
    slug: c.slug || "",
    imageUrl: mapStrapiImage(c.image),
    parent: c.parent ? { name: c.parent.name, slug: c.parent.slug || "" } : null,
    children: (c.children || []).map((ch: any) => ({
      name: ch.name,
      slug: ch.slug || "",
    })),
  }))
}

/**
 * Отримати категорію за slug
 * ТИМЧАСОВО: populate=image прибрано, див. коментар вище.
 */
export const getStrapiCategoryBySlug = async (
  slug: string
): Promise<StrapiCategory | null> => {
  const data = await strapiFetch(
    `/categories?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=parent&populate=children`
  )
  const item = data?.data?.[0]
  if (!item) return null
  return {
    id: item.id,
    documentId: item.documentId,
    name: item.name,
    slug: item.slug || "",
    imageUrl: mapStrapiImage(item.image),
    parent: item.parent ? { name: item.parent.name, slug: item.parent.slug || "" } : null,
    children: (item.children || []).map((ch: any) => ({
      name: ch.name,
      slug: ch.slug || "",
    })),
  }
}

/**
 * Отримати SKU всіх товарів в категорії за slug (тільки пряма прив'язка, без нащадків)
 *
 * ВАЖЛИВО: фільтрація ТА populate товару по полю "categories" (це owning-сторона
 * manyToMany з inversedBy) у цій версії Strapi 5 не працює — фільтр падає з помилкою
 * "Invalid key categories", а populate=categories на /products мовчки повертає
 * товар БЕЗ поля categories взагалі (підтверджено прямими запитами до API).
 * Натомість фільтрація/populate у зворотньому напрямку (categories -> products,
 * mappedBy-сторона) працює штатно. Тому всюди йдемо через категорію, а не товар.
 */
export const getStrapiProductSkusByCategory = async (
  slug: string
): Promise<string[]> => {
  const data = await strapiFetch(
    `/categories?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[products][fields][0]=sku&pagination[pageSize]=1`
  )
  const cat = data?.data?.[0]
  const skus = (cat?.products || []).map((p: any) => p.sku).filter(Boolean)
  return Array.from(new Set(skus))
}

/**
 * Знаходить slug категорії, до якої прив'язаний товар з даним SKU —
 * зворотній пошук через усі категорії (бо populate/filter з боку товару
 * не працює, див. коментар вище). Використовується для хлібних крихт
 * і лівого сайдбару на картці товару.
 */
export const getCategorySlugForSku = async (sku: string): Promise<string | null> => {
  if (!sku) return null
  const data = await strapiFetch(
    `/categories?populate[products][fields][0]=sku&pagination[pageSize]=100`
  )
  for (const cat of data?.data || []) {
    const skus = (cat.products || []).map((p: any) => p.sku)
    if (skus.includes(sku)) return cat.slug || null
  }
  return null
}

/**
 * Збирає slug цієї категорії + УСІХ її нащадків (рекурсивно, будь-яка глибина)
 */
function collectDescendantSlugs(slug: string, bySlug: Map<string, StrapiCategory>): string[] {
  const slugs = new Set([slug])
  for (const current of slugs) {
    for (const child of bySlug.get(current)?.children ?? []) {
      if (child.slug) slugs.add(child.slug)
    }
  }
  return [...slugs]
}

/**
 * Отримати SKU товарів цієї категорії ТА ВСІХ її підкатегорій (рекурсивно).
 * Використовується для верхніх рівнів дерева (напр. "Електротовари"),
 * щоб одразу показати ВСІ товари з усіх вкладених підкатегорій
 * (бренд, серія, тип тощо), а не тільки ті, що прямо помічені в цю категорію.
 *
 * Так само, як і getStrapiProductSkusByCategory, йде через категорії
 * (categories -> products), а не через фільтр товару по "categories".
 */
export const getStrapiProductSkusByCategoryTree = async (
  slug: string,
  allCategories: StrapiCategory[]
): Promise<string[]> => {
  const bySlug = new Map(allCategories.map((c) => [c.slug, c]))
  const slugs = collectDescendantSlugs(slug, bySlug)
  const skus = new Set<string>()
  for (let start = 0; start < slugs.length; start += 50) {
    const filter = strapiInFilter("slug", slugs.slice(start, start + 50))
    const rows = await strapiList<{ products?: { sku?: string }[] }>(
      `/categories?${filter}&populate[products][fields][0]=sku`, 50
    )
    if (!rows) throw new Error("Strapi category products unavailable")
    for (const category of rows) {
      for (const product of category.products ?? []) {
        if (product.sku) skus.add(product.sku)
      }
    }
  }
  return [...skus]
}

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

export const getStrapiProductBySku = async (
  sku: string
): Promise<StrapiProductContent | null> => {
  if (!sku) return null
  const data = await strapiFetch(
    `/products?filters[sku][$eq]=${encodeURIComponent(sku)}&populate=main_image&populate=categories`
  )
  const item = data?.data?.[0]
  if (!item) return null
  return mapStrapiProduct(item)
}

export const getStrapiProductsBySkus = async (
  skus: string[],
  requireComplete = false
): Promise<Record<string, StrapiProductContent>> => {
  const uniqueSkus = [...new Set(skus)]
  const map = new Map<string, StrapiProductContent>()
  for (let start = 0; start < uniqueSkus.length; start += 50) {
    const filter = strapiInFilter("sku", uniqueSkus.slice(start, start + 50))
    const rows = await strapiList<any>(`/products?${filter}&populate=main_image&populate=categories`, 50)
    if (!rows && requireComplete) throw new Error("Strapi product metadata unavailable")
    for (const item of rows ?? []) map.set(item.sku, mapStrapiProduct(item))
  }
  return Object.fromEntries(map)
}

export const enrichProductWithStrapi = async <T extends { variants?: { sku?: string | null }[] | null }>(
  product: T
): Promise<T & { strapiContent: StrapiProductContent | null }> => {
  const sku = product.variants?.[0]?.sku
  const strapiContent = sku ? await getStrapiProductBySku(sku) : null
  return { ...product, strapiContent }
}

export const enrichProductsWithStrapi = async <T extends { variants?: { sku?: string | null }[] | null }>(
  products: T[]
): Promise<(T & { strapiContent: StrapiProductContent | null })[]> => {
  const skus = products
    .map((p) => p.variants?.[0]?.sku)
    .filter((s): s is string => !!s)
  const strapiMap = await getStrapiProductsBySkus(skus)
  return products.map((p) => {
    const sku = p.variants?.[0]?.sku
    return { ...p, strapiContent: (sku && strapiMap[sku]) || null }
  })
}
