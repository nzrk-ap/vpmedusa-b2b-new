import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

export default function OrderCard({ order }: { order: HttpTypes.StoreOrder }) {
  const items = order.items ?? []
  const quantity = items.reduce((count, item) => count + item.quantity, 0)
  const remaining = items.length - 3

  return (
    <article className="account-panel grid gap-3" data-testid="order-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold">Замовлення № <span data-testid="order-display-id">{order.display_id ?? order.id}</span></h2>
          <p className="text-sm text-ui-fg-subtle" data-testid="order-created-at">
            {new Date(order.created_at).toLocaleDateString("uk-UA", { timeZone: "Europe/Kyiv" })}
          </p>
        </div>
        <p className="font-semibold tabular-nums" data-testid="order-amount">
          {convertToLocale({ amount: order.total, currency_code: order.currency_code })}
        </p>
      </div>
      {items.length > 0 && (
        <>
          <p className="text-sm text-ui-fg-subtle">Усього товарів: {quantity}</p>
          <ul className="grid gap-2 sm:grid-cols-3" role="list">
            {items.slice(0, 3).map((item) => (
              <li className="flex min-w-0 items-center gap-2 text-sm" key={item.id} data-testid="order-item">
                <div className="w-10 shrink-0" aria-hidden="true">
                  <Thumbnail thumbnail={item.thumbnail} images={item.product?.images} size="square" />
                </div>
                <span className="min-w-0">
                  <span data-testid="item-title">{item.product_title || item.title}</span>{" "}
                  <span className="whitespace-nowrap" data-testid="item-quantity">× {item.quantity}</span>
                </span>
              </li>
            ))}
          </ul>
          {remaining > 0 && <p className="text-sm text-ui-fg-subtle">Інші позиції: {remaining}</p>}
        </>
      )}
      <LocalizedClientLink href={`/account/orders/details/${order.id}`} className="account-secondary justify-self-start" data-testid="order-details-link">
        Переглянути деталі
      </LocalizedClientLink>
    </article>
  )
}
