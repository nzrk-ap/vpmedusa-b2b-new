import { HttpTypes } from "@medusajs/types"

const paymentStatus: Record<string, string> = {
  not_paid: "Не оплачено",
  awaiting: "Очікує оплати",
  authorized: "Оплату авторизовано",
  partially_authorized: "Оплату частково авторизовано",
  captured: "Оплачено",
  partially_captured: "Частково оплачено",
  refunded: "Кошти повернено",
  partially_refunded: "Кошти частково повернено",
  canceled: "Оплату скасовано",
  requires_action: "Потрібна дія для оплати",
}

const fulfillmentStatus: Record<string, string> = {
  not_fulfilled: "Очікує відправлення",
  partially_fulfilled: "Частково зібрано",
  fulfilled: "Зібрано",
  partially_shipped: "Частково відправлено",
  shipped: "Відправлено",
  partially_delivered: "Частково доставлено",
  delivered: "Доставлено",
  canceled: "Доставку скасовано",
}

export default function OrderDetails({ order, showStatus }: { order: HttpTypes.StoreOrder; showStatus?: boolean }) {
  return (
    <section className="account-panel">
      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-ui-fg-subtle">Номер замовлення</dt>
          <dd className="font-semibold" data-testid="order-id">{order.display_id ?? order.id}</dd>
        </div>
        <div>
          <dt className="text-sm text-ui-fg-subtle">Дата замовлення</dt>
          <dd data-testid="order-date">{new Date(order.created_at).toLocaleDateString("uk-UA", { timeZone: "Europe/Kyiv" })}</dd>
        </div>
        {showStatus && (
          <>
            <div>
              <dt className="text-sm text-ui-fg-subtle">Статус доставки</dt>
              <dd data-testid="order-status">{fulfillmentStatus[order.fulfillment_status] ?? "Статус недоступний"}</dd>
            </div>
            <div>
              <dt className="text-sm text-ui-fg-subtle">Статус оплати</dt>
              <dd data-testid="order-payment-status">{paymentStatus[order.payment_status] ?? "Статус недоступний"}</dd>
            </div>
          </>
        )}
        <div className="sm:col-span-2">
          <dt className="text-sm text-ui-fg-subtle">Ідентифікатор для передачі замовлення</dt>
          <dd className="font-mono text-sm" data-testid="order-transfer-id">{order.id}</dd>
        </div>
      </dl>
    </section>
  )
}
