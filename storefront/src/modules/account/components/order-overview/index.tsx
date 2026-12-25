import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OrderCard from "../order-card"

export default function OrderOverview({ orders }: { orders: HttpTypes.StoreOrder[] | null }) {
  if (orders === null) {
    return <p className="account-panel text-sm text-rose-700" role="alert" data-testid="orders-unavailable">Замовлення зараз недоступні. Оновіть сторінку, щоб спробувати ще раз.</p>
  }

  if (!orders.length) {
    return (
      <div className="account-panel grid gap-3 justify-items-start" data-testid="no-orders-container">
        <p>У вас ще немає замовлень.</p>
        <LocalizedClientLink href="/catalog" className="account-secondary" data-testid="continue-shopping-button">Перейти до каталогу</LocalizedClientLink>
      </div>
    )
  }

  return (
    <ul className="grid gap-3" role="list">
      {orders.map((order) => <li key={order.id}><OrderCard order={order} /></li>)}
    </ul>
  )
}
