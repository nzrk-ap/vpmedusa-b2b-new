import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import CartLine from "../components/cart-line"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const items = cart?.items

  return (
    <section
      className="cart-page porto-container py-6 sm:py-10"
      data-testid="cart-container"
      aria-labelledby="cart-title"
    >
      <h1 id="cart-title" className="mb-5 text-2xl font-bold text-ui-fg-base sm:text-3xl">
        Кошик
      </h1>
      {cart && items?.length ? (
        <div className="cart-layout">
          <div className="min-w-0">
            {!customer && <SignInPrompt />}
            <div className="cart-line cart-line-header" aria-hidden="true">
              <span>Товар</span>
              <span className="text-right">Ціна за шт.</span>
              <span>Кількість</span>
              <span className="text-right">Сума</span>
              <span />
            </div>
            <ul aria-label="Товари в кошику" className="cart-items" role="list">
              {[...items]
                .sort(
                  (a, b) =>
                    new Date(b.created_at ?? 0).getTime() -
                    new Date(a.created_at ?? 0).getTime()
                )
                .map((item) => (
                  <CartLine key={item.id} item={item} currencyCode={cart.currency_code} />
                ))}
            </ul>
            <LocalizedClientLink href="/catalog" className="cart-button mt-4">
              Продовжити покупки
            </LocalizedClientLink>
          </div>
          <Summary cart={cart} />
        </div>
      ) : (
        <EmptyCartMessage />
      )}
    </section>
  )
}

export default CartTemplate
