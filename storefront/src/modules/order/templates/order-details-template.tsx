import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "../components/help"
import Items from "../components/items"
import OrderDetails from "../components/order-details"
import OrderSummary from "../components/order-summary"
import PaymentDetails from "../components/payment-details"
import ShippingDetails from "../components/shipping-details"

export default function OrderDetailsTemplate({ order }: { order: HttpTypes.StoreOrder }) {
  return (
    <div data-testid="order-details-container">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Деталі замовлення</h1>
        <LocalizedClientLink href="/account/orders" className="account-secondary" data-testid="back-to-overview-button">До замовлень</LocalizedClientLink>
      </div>
      <OrderDetails order={order} showStatus />
      <div className="order-layout mt-4">
        <div className="grid min-w-0 gap-4">
          <Items order={order} />
          <ShippingDetails order={order} />
        </div>
        <div className="grid min-w-0 gap-4">
          <OrderSummary order={order} />
          <PaymentDetails order={order} />
          <Help />
        </div>
      </div>
    </div>
  )
}
