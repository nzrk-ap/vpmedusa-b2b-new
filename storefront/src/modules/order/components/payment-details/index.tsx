import { isManual, isStripeLike, paymentInfoMap } from "@lib/constants"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

export default function PaymentDetails({ order }: { order: HttpTypes.StoreOrder }) {
  const payments = order.payment_collections?.flatMap((collection) => collection.payments ?? []) ?? []
  return (
    <section className="account-panel" aria-labelledby="order-payment-title">
      <h2 className="mb-3 text-lg font-semibold" id="order-payment-title">Оплата</h2>
      {payments.length ? (
        <ul className="grid gap-2 text-sm" role="list">
          {payments.map((payment) => {
            const provider = payment.provider_id
            const label = isStripeLike(provider) ? "Банківська картка"
              : isManual(provider) ? "Оплата вручну"
              : paymentInfoMap[provider]?.title ?? "Спосіб оплати"
            const lastFour = payment.data?.card_last4
            return (
              <li key={payment.id} className="flex flex-wrap justify-between gap-2">
                <span data-testid="payment-method">
                  {label}{typeof lastFour === "string" && /^\d{4}$/.test(lastFour) && ` · •••• ${lastFour}`}
                </span>
                <span className="tabular-nums" data-testid="payment-amount">
                  {convertToLocale({ amount: payment.amount, currency_code: order.currency_code })}
                </span>
              </li>
            )
          })}
        </ul>
      ) : <p className="text-sm text-ui-fg-subtle">Дані про оплату недоступні.</p>}
    </section>
  )
}
