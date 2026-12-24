import type { ExecArgs, IProductModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { publishDemoProducts } from "./seed"

const productTypes = ["Вимикач", "Розетка", "Рамка", "Світильник", "Датчик руху"]
const productCount = 100

const demoProducts = Array.from({ length: productCount }, (_, index) => {
  const number = String(index + 1).padStart(3, "0")

  return {
    id: `prod_demo_catalog_${number}`,
    title: `${productTypes[index % productTypes.length]} Demo ${number}`,
    handle: `demo-catalog-${number}`,
    variants: [
      { color: "Білий", sku: `DEMO-CATALOG-${number}`, uah: 79 + index * 5, other: 3 + index },
    ],
  }
})

export default async function seedDemoCatalog({ container }: ExecArgs) {
  const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
  const existing = await productService.listProducts(
    { id: demoProducts.map(product => product.id) },
    { select: ["id"], take: productCount, withDeleted: true }
  )

  const existingIds = new Set(existing.map(product => product.id))
  const missing = demoProducts.filter(product => !existingIds.has(product.id))
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  logger.info(`Skipped ${existingIds.size} demo product(s) with existing IDs.`)

  await publishDemoProducts(container, missing)
}
