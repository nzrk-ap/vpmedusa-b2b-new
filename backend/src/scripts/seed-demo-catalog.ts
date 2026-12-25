import type { ExecArgs, IProductModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { batchLinkProductsToCategoryWorkflow, createProductCategoriesWorkflow } from "@medusajs/medusa/core-flows"
import { backfillDemoProductImages, backfillDemoProductPrices, demoImageUrls, publishDemoProducts } from "./seed"

const productTypes = [
  { title: "Вимикач", imageUrl: demoImageUrls.switch, category: { name: "Вимикачі", handle: "demo-switches" } },
  { title: "Розетка", imageUrl: demoImageUrls.socket, category: { name: "Розетки", handle: "demo-sockets" } },
  { title: "Рамка", imageUrl: demoImageUrls.frame, category: { name: "Рамки", handle: "demo-frames" } },
  { title: "Світильник", imageUrl: demoImageUrls.light, category: { name: "Світильники", handle: "demo-lights" } },
  { title: "Датчик руху", imageUrl: demoImageUrls.sensor, category: { name: "Датчики руху", handle: "demo-motion-sensors" } },
]
const productCount = 100

const demoProducts = Array.from({ length: productCount }, (_, index) => {
  const number = String(index + 1).padStart(3, "0")
  const type = productTypes[index % productTypes.length]

  return {
    id: `prod_demo_catalog_${number}`,
    title: `${type.title} Demo ${number}`,
    handle: `demo-catalog-${number}`,
    imageUrl: type.imageUrl,
    categoryHandle: type.category.handle,
    variants: [
      { color: "Білий", sku: `DEMO-CATALOG-${number}`, uah: 79 + index * 5 },
    ],
  }
})

export default async function seedDemoCatalog({ container }: ExecArgs) {
  const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
  const existing = await productService.listProducts(
    { id: demoProducts.map(product => product.id) },
    {
      select: ["id", "handle", "thumbnail", "deleted_at"],
      relations: ["images", "categories"],
      take: productCount,
      withDeleted: true,
    }
  )

  const existingIds = new Set(existing.map(product => product.id))
  const missing = demoProducts.filter(product => !existingIds.has(product.id))
  await publishDemoProducts(container, missing)
  await backfillDemoProductPrices(container, existing, demoProducts)
  await backfillDemoProductImages(container, existing, demoProducts)

  const pendingIds = new Set([
    ...missing.map(product => product.id),
    ...existing.filter(product => !product.deleted_at && !product.categories?.length).map(product => product.id),
  ])
  if (!pendingIds.size) return

  const groups = productTypes.map(({ category }) => ({
    category,
    productIds: demoProducts
      .filter(product => product.categoryHandle === category.handle && pendingIds.has(product.id))
      .map(product => product.id),
  })).filter(group => group.productIds.length > 0)

  const existingCategories = await productService.listProductCategories({
    handle: groups.map(group => group.category.handle),
  })
  const categoriesByHandle = new Map(existingCategories.map(category => [category.handle, category]))

  for (const { category, productIds } of groups) {
    let categoryId = categoriesByHandle.get(category.handle)?.id
    if (!categoryId) {
      const { result: [created] } = await createProductCategoriesWorkflow(container).run({
        input: { product_categories: [{ ...category, is_active: true, is_internal: false }] },
      })
      categoryId = created.id
    }

    await batchLinkProductsToCategoryWorkflow(container).run({
      input: { id: categoryId, add: productIds },
    })
  }

  container.resolve(ContainerRegistrationKeys.LOGGER).info(`Assigned categories to ${pendingIds.size} demo product(s).`)
}
