import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

export default function ShippingDetails({ order }: { order: HttpTypes.StoreOrder }) {
  const address = order.shipping_address
  const methods = order.shipping_methods ?? []

  return (
    <section className="account-panel" aria-labelledby="order-delivery-title">
      <h2 className="mb-3 text-lg font-semibold" id="order-delivery-title">Доставка</h2>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div data-testid="shipping-address-summary">
          <dt className="font-semibold">Адреса доставки</dt>
          {address ? (
            <dd className="grid gap-1 text-ui-fg-subtle">
              <span>{[address.first_name, address.last_name].filter(Boolean).join(" ")}</span>
              <span>{[address.address_1, address.address_2].filter(Boolean).join(", ")}</span>
              <span>{[address.postal_code, address.city, address.country_code?.toUpperCase()].filter(Boolean).join(" ")}</span>
            </dd>
          ) : <dd className="text-ui-fg-subtle">Адреса недоступна.</dd>}
        </div>
        <div data-testid="shipping-contact-summary">
          <dt className="font-semibold">Контакти</dt>
          <dd className="grid gap-1 text-ui-fg-subtle">
            {address?.phone && <span>{address.phone}</span>}
            {order.email && <span data-testid="order-email">{order.email}</span>}
            {!address?.phone && !order.email && "Контактні дані недоступні."}
          </dd>
        </div>
        <div data-testid="shipping-method-summary">
          <dt className="font-semibold">Спосіб доставки</dt>
          <dd className="grid gap-1 text-ui-fg-subtle">
            {methods.length ? methods.map((method) => (
              <span key={method.id}>
                {method.name}
                {typeof method.total === "number" && ` · ${convertToLocale({ amount: method.total, currency_code: order.currency_code })}`}
              </span>
            )) : "Спосіб доставки недоступний."}
          </dd>
        </div>
      </dl>
    </section>
  )
}
