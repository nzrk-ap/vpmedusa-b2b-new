import { HttpTypes } from "@medusajs/types"
import Item from "../item"

export default function Items({ order }: { order: HttpTypes.StoreOrder }) {
  return (
    <section className="account-panel" aria-labelledby="order-items-title">
      <h2 className="mb-2 text-lg font-semibold" id="order-items-title">Товари</h2>
      {order.items?.length ? (
        <ul className="divide-y divide-ui-border-base" data-testid="products-table" role="list">
          {order.items.map((item) => <Item key={item.id} item={item} currencyCode={order.currency_code} />)}
        </ul>
      ) : (
        <p className="text-sm text-ui-fg-subtle">Список товарів недоступний.</p>
      )}
    </section>
  )
}
