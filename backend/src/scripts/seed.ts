import type {
  ExecArgs,
  AddPricesDTO,
  IFulfillmentModuleService,
  IPricingModuleService,
  IProductModuleService,
  ISalesChannelModuleService,
  IStoreModuleService,
  ProductDTO,
} from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import { createProductsWorkflow, upsertVariantPricesWorkflow } from "@medusajs/medusa/core-flows"

export const demoImageUrls = {
  switch: "/images/demo-products/switch.webp",
  socket: "/images/demo-products/socket.webp",
  frame: "/images/demo-products/frame.webp",
  light: "/images/demo-products/light.webp",
  sensor: "/images/demo-products/sensor.webp",
} as const

type DemoProduct = {
  id?: string
  title: string
  handle: string
  imageUrl: string
  variants: { color: string; sku: string; uah: number }[]
}

const demoProducts: DemoProduct[] = [
  {
    title: "Демо-вимикач",
    handle: "demo-switch",
    imageUrl: demoImageUrls.switch,
    variants: [
      { color: "Білий", sku: "DEMO-SWITCH-WHITE", uah: 129 },
      { color: "Чорний", sku: "DEMO-SWITCH-BLACK", uah: 149 },
    ],
  },
  {
    title: "Демо-розетка",
    handle: "demo-socket",
    imageUrl: demoImageUrls.socket,
    variants: [{ color: "Білий", sku: "DEMO-SOCKET-WHITE", uah: 189 }],
  },
  {
    title: "Демо-рамка",
    handle: "demo-frame",
    imageUrl: demoImageUrls.frame,
    variants: [{ color: "Білий", sku: "DEMO-FRAME-WHITE", uah: 79 }],
  },
]

export default async function seedDemoProducts({ container }: ExecArgs) {
  const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
  const existing = await productService.listProducts(
    { handle: demoProducts.map(product => product.handle) },
    { select: ["id", "handle", "thumbnail", "deleted_at"], relations: ["images"], withDeleted: true }
  )
  const existingHandles = new Set(existing.map(product => product.handle))
  const missing = demoProducts.filter(product => !existingHandles.has(product.handle))

  await publishDemoProducts(container, missing)
  await backfillDemoProductPrices(container, existing, demoProducts)
  await backfillDemoProductImages(container, existing, demoProducts)
}

export async function backfillDemoProductPrices(
  container: ExecArgs["container"],
  existing: ProductDTO[],
  definitions: DemoProduct[]
) {
  const productIds = existing.filter(product => !product.deleted_at).map(product => product.id)
  if (!productIds.length) return

  const amountBySku = new Map(definitions.flatMap(product => product.variants.map(variant =>
    [variant.sku, variant.uah] as const
  )))
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: [
      "id", "product_id", "sku", "price_set.id", "price_set.prices.currency_code",
      "price_set.prices.price_list_id", "price_set.prices.rules_count",
      "price_set.prices.min_quantity", "price_set.prices.max_quantity",
    ],
    filters: { product_id: productIds, sku: [...amountBySku.keys()] },
  })

  const pricesToAdd: AddPricesDTO[] = []
  const variantsWithoutPriceSets: { variant_id: string; product_id: string; prices: AddPricesDTO["prices"] }[] = []
  for (const variant of variants) {
    const amount = variant.sku ? amountBySku.get(variant.sku) : undefined
    if (amount === undefined || !variant.product_id) continue

    const priceSet = variant.price_set
    const hasBasePrice = priceSet?.prices?.some(price =>
      price.currency_code === "uah" && !price.price_list_id && !price.rules_count &&
      price.min_quantity == null && price.max_quantity == null
    )
    if (hasBasePrice) continue

    const prices = [{ currency_code: "uah", amount }]
    if (priceSet?.id) {
      pricesToAdd.push({ priceSetId: priceSet.id, prices })
    } else {
      variantsWithoutPriceSets.push({ variant_id: variant.id, product_id: variant.product_id, prices })
    }
  }

  if (pricesToAdd.length) {
    const pricing = container.resolve<IPricingModuleService>(Modules.PRICING)
    await pricing.addPrices(pricesToAdd)
  }
  if (variantsWithoutPriceSets.length) {
    await upsertVariantPricesWorkflow(container).run({
      input: { variantPrices: variantsWithoutPriceSets, previousVariantIds: [] },
    })
  }

  const updated = pricesToAdd.length + variantsWithoutPriceSets.length
  if (updated) container.resolve(ContainerRegistrationKeys.LOGGER).info(`Backfilled UAH prices for ${updated} demo variant(s).`)
}

export async function backfillDemoProductImages(
  container: ExecArgs["container"],
  existing: ProductDTO[],
  definitions: DemoProduct[]
) {
  const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
  const imageUrls = new Map(definitions.map(product => [product.id ?? product.handle, product.imageUrl]))
  let updated = 0

  for (const product of existing) {
    const imageUrl = imageUrls.get(product.id) ?? imageUrls.get(product.handle)
    if (product.deleted_at || !imageUrl || (product.thumbnail && product.images.length)) continue

    await productService.updateProducts(product.id, {
      ...(!product.thumbnail && { thumbnail: product.images[0]?.url || imageUrl }),
      ...(!product.images.length && { images: [{ url: product.thumbnail || imageUrl }] }),
    })
    updated += 1
  }

  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (updated) logger.info(`Backfilled images for ${updated} demo product(s).`)
}

export async function publishDemoProducts(container: ExecArgs["container"], missing: DemoProduct[]) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!missing.length) {
    logger.info("No new demo products to publish.")
    return
  }

  const storeService = container.resolve<IStoreModuleService>(Modules.STORE)
  const salesChannelService = container.resolve<ISalesChannelModuleService>(Modules.SALES_CHANNEL)
  const fulfillmentService = container.resolve<IFulfillmentModuleService>(Modules.FULFILLMENT)
  const [stores, channels, shippingProfiles] = await Promise.all([
    storeService.listStores(),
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

  await createProductsWorkflow(container).run({
    input: {
      products: missing.map(product => ({
        id: product.id,
        title: product.title,
        handle: product.handle,
        thumbnail: product.imageUrl,
        images: [{ url: product.imageUrl }],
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
          prices: [{ currency_code: "uah", amount: variant.uah }],
        })),
      })),
    },
  })

  logger.info(`Published ${missing.length} demo product(s) in the "${channel.name}" sales channel.`)
}
