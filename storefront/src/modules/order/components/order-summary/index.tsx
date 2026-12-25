import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

export default function OrderSummary({ order }: { order: HttpTypes.StoreOrder }) {
  const rows = [
    { label: "Проміжний підсумок", amount: order.subtotal },
    { label: "Доставка", amount: order.shipping_total },
    { label: "Податки", amount: order.tax_total },
    ...(order.discount_total > 0 ? [{ label: "Знижка", amount: -order.discount_total }] : []),
    ...(order.gift_card_total > 0 ? [{ label: "Подарункова картка", amount: -order.gift_card_total }] : []),
  ]

  return (
    <section className="account-panel" aria-labelledby="order-summary-title">
      <h2 className="mb-3 text-lg font-semibold" id="order-summary-title">Підсумок замовлення</h2>
      <dl className="grid gap-2 text-sm">
        {rows.filter(({ amount }) => typeof amount === "number").map(({ label, amount }) => (
          <div className="flex justify-between gap-3" key={label}>
            <dt>{label}</dt>
            <dd className="text-right tabular-nums">{convertToLocale({ amount, currency_code: order.currency_code })}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between gap-3 border-t border-ui-border-base pt-3 font-semibold">
          <dt>Разом</dt>
          <dd className="text-right tabular-nums" data-testid="order-total" data-value={order.total}>
            {convertToLocale({ amount: order.total, currency_code: order.currency_code })}
          </dd>
        </div>
      </dl>
    </section>
  )
}
