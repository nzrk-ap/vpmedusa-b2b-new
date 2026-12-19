import { listProducts } from "@lib/data/products"
import type { HttpTypes } from "@medusajs/types"
import InteractiveLink from "@modules/common/components/interactive-link"
import ProductPreview from "@modules/products/components/product-preview"

export default async function ProductRail({
  collection,
  region,
}: {
  collection: HttpTypes.StoreCollection
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      collection_id: collection.id,
    },
  })

  if (!products.length) return null

  const headingId = `collection-${collection.id}`
  return (
    <section aria-labelledby={headingId} className="mt-8 border-t border-gray-200 pt-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id={headingId} className="min-w-0 break-words text-xl font-bold">{collection.title}</h2>
        <InteractiveLink href={`/collections/${collection.handle}`}>
          Переглянути всі
        </InteractiveLink>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
        {products.map(product => (
          <li key={product.id} className="min-w-0">
            <ProductPreview product={product} region={region} />
          </li>
        ))}
      </ul>
    </section>
  )
}
