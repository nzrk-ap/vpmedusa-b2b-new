import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function Overview({ customer, orders }: {
  customer: HttpTypes.StoreCustomer
  orders: HttpTypes.StoreOrder[] | null
}) {
  const count = customer.addresses?.length ?? 0

  return (
    <div data-testid="overview-page-wrapper">
      <h1 className="account-title" data-testid="welcome-message">
        {customer.first_name ? `Вітаємо, ${customer.first_name}` : "Особистий кабінет"}
      </h1>
      <p className="mb-4 text-sm text-ui-fg-subtle [overflow-wrap:anywhere]" data-testid="customer-email">{customer.email}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <section className="account-panel">
          <h2 className="mb-2 font-semibold">Контактні дані</h2>
          <LocalizedClientLink href="/account/profile" className="account-link">Перейти до профілю</LocalizedClientLink>
        </section>
        <section className="account-panel">
          <h2 className="mb-2 font-semibold">Збережені адреси</h2>
          <p className="mb-2 text-sm text-ui-fg-subtle" data-testid="addresses-count" data-value={count}>Кількість адрес: {count}</p>
          <LocalizedClientLink href="/account/addresses" className="account-link">Керувати адресами</LocalizedClientLink>
        </section>
      </div>
      <section className="account-panel mt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Останні замовлення</h2>
          <LocalizedClientLink href="/account/orders" className="account-link">Усі замовлення</LocalizedClientLink>
        </div>
        {orders === null ? (
          <p className="text-sm text-ui-fg-subtle">Замовлення зараз недоступні.</p>
        ) : orders.length ? (
          <ul className="divide-y divide-ui-border-base" data-testid="orders-wrapper">
            {orders.slice(0, 5).map((order) => (
              <li key={order.id} data-testid="order-wrapper" data-value={order.id}>
                <LocalizedClientLink
                  href={`/account/orders/details/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm hover:text-[#0155b5]"
                  data-testid="open-order-button"
                >
                  <span className="font-semibold" data-testid="order-id">№ {order.display_id}</span>
                  <span data-testid="order-created-date">{new Date(order.created_at).toLocaleDateString("uk-UA")}</span>
                  <span className="tabular-nums" data-testid="order-amount">{convertToLocale({ amount: order.total, currency_code: order.currency_code })}</span>
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ui-fg-subtle" data-testid="no-orders-message">У вас ще немає замовлень.</p>
        )}
      </section>
    </div>
  )
}
