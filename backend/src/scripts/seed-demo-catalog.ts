import type { ExecArgs, IProductModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { backfillDemoProductImages, demoImageUrls, publishDemoProducts } from "./seed"

const productTypes = [
  { title: "Вимикач", imageUrl: demoImageUrls.switch },
  { title: "Розетка", imageUrl: demoImageUrls.socket },
  { title: "Рамка", imageUrl: demoImageUrls.frame },
  { title: "Світильник", imageUrl: demoImageUrls.light },
  { title: "Датчик руху", imageUrl: demoImageUrls.sensor },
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
    variants: [
      { color: "Білий", sku: `DEMO-CATALOG-${number}`, uah: 79 + index * 5, other: 3 + index },
    ],
  }
})

export default async function seedDemoCatalog({ container }: ExecArgs) {
  const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
  const existing = await productService.listProducts(
    { id: demoProducts.map(product => product.id) },
    {
      select: ["id", "handle", "thumbnail", "deleted_at"],
      relations: ["images"],
      take: productCount,
      withDeleted: true,
    }
  )

  const existingIds = new Set(existing.map(product => product.id))
  const missing = demoProducts.filter(product => !existingIds.has(product.id))
  await publishDemoProducts(container, missing)
  await backfillDemoProductImages(container, existing, demoProducts)
}
