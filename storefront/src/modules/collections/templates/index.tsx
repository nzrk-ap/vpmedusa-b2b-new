import type { HttpTypes } from "@medusajs/types"
import type { ListingOptions } from "@modules/store/components/listing-query"
import BaseProductsTemplate from "@modules/store/templates/base-products-template"

export default function CollectionTemplate({ countryCode, collection, listing }: {
  countryCode: string
  collection: HttpTypes.StoreCollection
  listing: ListingOptions
}) {
  return <BaseProductsTemplate countryCode={countryCode} title={collection.title} collectionId={collection.id} listing={listing} />
}
