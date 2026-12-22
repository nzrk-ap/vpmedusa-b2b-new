import CartTotals from "@modules/common/components/cart-totals"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)

  return (
    <section className="cart-summary" aria-labelledby="cart-summary-title">
      <h2 id="cart-summary-title" className="text-xl font-bold">Підсумок замовлення</h2>
      <DiscountCode cart={cart} language="uk" />
      <CartTotals totals={cart} language="uk" />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        className="cart-button cart-button-primary w-full"
        data-testid="checkout-button"
      >
        Оформити замовлення
      </LocalizedClientLink>
    </section>
  )
}

export default Summary
