import type {
  ExecArgs,
  IFulfillmentModuleService,
  IProductModuleService,
  IRegionModuleService,
  ISalesChannelModuleService,
  IStoreModuleService,
} from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"

type DemoProduct = {
  id?: string
  title: string
  handle: string
  variants: { color: string; sku: string; uah: number; other: number }[]
}

const demoProducts: DemoProduct[] = [
  {
    title: "Демо-вимикач",
    handle: "demo-switch",
    variants: [
      { color: "Білий", sku: "DEMO-SWITCH-WHITE", uah: 129, other: 4 },
      { color: "Чорний", sku: "DEMO-SWITCH-BLACK", uah: 149, other: 5 },
    ],
  },
  {
    title: "Демо-розетка",
    handle: "demo-socket",
    variants: [{ color: "Білий", sku: "DEMO-SOCKET-WHITE", uah: 189, other: 6 }],
  },
  {
    title: "Демо-рамка",
    handle: "demo-frame",
    variants: [{ color: "Білий", sku: "DEMO-FRAME-WHITE", uah: 79, other: 3 }],
  },
]

export default async function seedDemoProducts({ container }: ExecArgs) {
  const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
  const existing = await productService.listProducts(
    { handle: demoProducts.map(product => product.handle) },
    { select: ["handle"] }
  )
  const existingHandles = new Set(existing.map(product => product.handle))
  const missing = demoProducts.filter(product => !existingHandles.has(product.handle))

  await publishDemoProducts(container, missing)
}

export async function publishDemoProducts(container: ExecArgs["container"], missing: DemoProduct[]) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!missing.length) {
    logger.info("Demo products already exist. Nothing to add.")
    return
  }

  const storeService = container.resolve<IStoreModuleService>(Modules.STORE)
  const regionService = container.resolve<IRegionModuleService>(Modules.REGION)
  const salesChannelService = container.resolve<ISalesChannelModuleService>(Modules.SALES_CHANNEL)
  const fulfillmentService = container.resolve<IFulfillmentModuleService>(Modules.FULFILLMENT)
  const [stores, regions, channels, shippingProfiles] = await Promise.all([
    storeService.listStores(),
    regionService.listRegions(),
    salesChannelService.listSalesChannels({ is_disabled: false }),
    fulfillmentService.listShippingProfiles({ type: "default" }),
  ])
  const configuredChannelId = process.env.DEMO_SALES_CHANNEL_ID || stores[0]?.default_sales_channel_id
  const channel = configuredChannelId
    ? channels.find(item => item.id === configuredChannelId)
    : channels.length === 1 ? channels[0] : undefined
  if (!channel) {
    throw new Error("Set an active default sales channel in Medusa Admin or provide DEMO_SALES_CHANNEL_ID.")
  }

  const currencies = [...new Set(regions.map(region => region.currency_code))]
  if (!currencies.length) throw new Error("Create a Medusa region before seeding demo products.")

  await createProductsWorkflow(container).run({
    input: {
      products: missing.map(product => ({
        id: product.id,
        title: product.title,
        handle: product.handle,
        description: "Демонстраційний товар для перевірки каталогу й кошика.",
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: shippingProfiles[0]?.id,
        sales_channels: [{ id: channel.id }],
        options: [{ title: "Колір", values: product.variants.map(variant => variant.color) }],
        variants: product.variants.map(variant => ({
          title: variant.color,
          sku: variant.sku,
          manage_inventory: false,
          options: { Колір: variant.color },
          prices: currencies.map(currency_code => ({
            currency_code,
            amount: currency_code === "uah" ? variant.uah : variant.other,
          })),
        })),
      })),
    },
  })

  logger.info(`Published ${missing.length} demo product(s) in the "${channel.name}" sales channel.`)
}
