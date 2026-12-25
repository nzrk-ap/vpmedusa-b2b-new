import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import Thumbnail from "@modules/products/components/thumbnail"

export default function Item({ item, currencyCode }: { item: HttpTypes.StoreOrderLineItem; currencyCode: string }) {
  const variant = item.variant?.title || item.variant_title

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 py-3" data-testid="product-row">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="w-12 shrink-0" aria-hidden="true">
          <Thumbnail thumbnail={item.thumbnail} images={item.product?.images} size="square" />
        </div>
        <div className="min-w-0 text-sm">
          <p className="font-semibold" data-testid="product-name">{item.product_title || item.title}</p>
          {variant && <p className="text-ui-fg-subtle" data-testid="product-variant">{variant}</p>}
          <p className="text-ui-fg-subtle">Кількість: <span data-testid="product-quantity">{item.quantity}</span></p>
        </div>
      </div>
      {typeof item.total === "number" && (
        <p className="ml-auto text-right text-sm font-semibold tabular-nums" data-testid="product-price">
          {convertToLocale({ amount: item.total, currency_code: currencyCode })}
        </p>
      )}
    </li>
  )
}
