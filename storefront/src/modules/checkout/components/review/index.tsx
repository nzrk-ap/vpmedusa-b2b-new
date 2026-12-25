"use client"

import { HttpTypes } from "@medusajs/types"
import { useSearchParams } from "next/navigation"
import PaymentButton from "../payment-button"

export default function Review({ cart }: { cart: HttpTypes.StoreCart }) {
  const isOpen = useSearchParams().get("step") === "review"

  return (
    <section className="checkout-panel" aria-labelledby="checkout-review" aria-current={isOpen ? "step" : undefined}>
      <div className="checkout-step-heading last:mb-0">
        <h2 id="checkout-review">4. Підтвердження</h2>
      </div>
      {isOpen && (
        <>
          <p className="text-sm text-ui-fg-subtle">Перевірте дані доставки, спосіб оплати й підсумок замовлення.</p>
          <PaymentButton cart={cart} />
        </>
      )}
    </section>
  )
}
