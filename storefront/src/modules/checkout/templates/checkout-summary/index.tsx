import { HttpTypes } from "@medusajs/types"
import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"

export default function CheckoutSummary({ cart }: { cart: HttpTypes.StoreCart }) {
  return (
    <aside className="checkout-summary checkout-panel" aria-labelledby="checkout-summary-title">
      <h2 id="checkout-summary-title" className="text-xl font-bold">Ваше замовлення</h2>
      <ItemsPreviewTemplate cart={cart} />
      <CartTotals totals={cart} language="uk" />
      <DiscountCode cart={cart} language="uk" />
    </aside>
  )
}
