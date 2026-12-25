"use client"

import { RadioGroup } from "@headlessui/react"
import { isManual, isStripeLike, paymentInfoMap } from "@lib/constants"
import { initiatePaymentSession } from "@lib/data/cart"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import ErrorMessage from "../error-message"
import PaymentContainer, { StripeCardContainer } from "../payment-container"

const checkoutPaymentInfo: typeof paymentInfoMap = {
  ...paymentInfoMap,
  pp_stripe_stripe: { ...paymentInfoMap.pp_stripe_stripe, title: "Банківська картка" },
  "pp_medusa-payments_default": {
    ...paymentInfoMap["pp_medusa-payments_default"],
    title: "Банківська картка",
  },
  pp_system_default: { ...paymentInfoMap.pp_system_default, title: "Оплата вручну" },
}

const stripeConfigured = !!(
  process.env.NEXT_PUBLIC_STRIPE_KEY ||
  process.env.NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY
)

export default function Payment({
  cart,
  availablePaymentMethods,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: HttpTypes.StorePaymentProvider[]
}) {
  const active = cart.payment_collection?.payment_sessions?.find(
    (session) => session.status === "pending"
  )
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cardComplete, setCardComplete] = useState(false)
  const [selection, setSelection] = useState(active?.provider_id ?? "")
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const isOpen = searchParams.get("step") === "payment"
  const methods = availablePaymentMethods.filter(
    ({ id }) => isManual(id) || (stripeConfigured && isStripeLike(id))
  )
  const noCharge = cart.total === 0
  const selected = methods.some(({ id }) => id === selection)
  const needsSession =
    active?.provider_id !== selection ||
    (isStripeLike(selection) && !active?.data?.client_secret)
  const ready = (!!active || noCharge) && !!cart.shipping_methods?.length

  function navigate(step: "payment" | "review") {
    const params = new URLSearchParams(searchParams)
    params.set("step", step)
    router.push(`${pathname}?${params}`)
  }

  async function prepare(method: string) {
    setPending(true)
    setError(null)
    try {
      await initiatePaymentSession({ provider_id: method })
      return true
    } catch {
      setError("Не вдалося підготувати оплату. Спробуйте ще раз.")
      return false
    } finally {
      setPending(false)
    }
  }

  async function submit() {
    if (pending) return
    if (noCharge) {
      navigate("review")
      return
    }
    if (!selected) return

    if (needsSession) {
      const prepared = await prepare(selection)
      if (!prepared || isStripeLike(selection)) return
    }
    navigate("review")
  }

  return (
    <section className="checkout-panel" aria-labelledby="checkout-payment" aria-current={isOpen ? "step" : undefined}>
      <div className="checkout-step-heading last:mb-0">
        <h2 id="checkout-payment">
          3. Оплата
          {!isOpen && ready && <CheckCircleSolid aria-hidden="true" />}
        </h2>
        {!isOpen && ready && (
          <button type="button" className="checkout-edit" data-testid="edit-payment-button" onClick={() => navigate("payment")}>
            Змінити
          </button>
        )}
      </div>
      <div hidden={!isOpen}>
        {noCharge ? (
          <p>До сплати 0. Додаткова оплата не потрібна.</p>
        ) : methods.length > 0 ? (
          <RadioGroup
            aria-label="Спосіб оплати"
            value={selection}
            disabled={pending}
            onChange={(method: string) => {
              setSelection(method)
              setCardComplete(false)
              setError(null)
              if (isStripeLike(method) && active?.provider_id !== method) {
                void prepare(method)
              }
            }}
          >
            {methods.map(({ id }) => (
              isStripeLike(id) ? (
                <StripeCardContainer
                  key={id}
                  paymentProviderId={id}
                  selectedPaymentOptionId={selection}
                  paymentInfoMap={checkoutPaymentInfo}
                  setError={setError}
                  setCardComplete={setCardComplete}
                  showCard={!needsSession}
                />
              ) : (
                <PaymentContainer
                  key={id}
                  paymentProviderId={id}
                  selectedPaymentOptionId={selection}
                  paymentInfoMap={checkoutPaymentInfo}
                />
              )
            ))}
          </RadioGroup>
        ) : (
          <ErrorMessage error="Способи оплати наразі недоступні." data-testid="payment-method-unavailable" />
        )}
        <ErrorMessage error={error} data-testid="payment-method-error-message" />
        {(noCharge || methods.length > 0) && (
          <Button
            type="button"
            className="checkout-action"
            onClick={submit}
            isLoading={pending}
            disabled={pending || (!noCharge && (!selected || (isStripeLike(selection) && !needsSession && !cardComplete)))}
            data-testid="submit-payment-button"
          >
            {needsSession && isStripeLike(selection) && !noCharge ? "Підготувати оплату карткою" : "Перейти до підтвердження"}
          </Button>
        )}
      </div>
      {!isOpen && ready && (
        <p data-testid="payment-method-summary" className="text-sm text-ui-fg-subtle">
          {noCharge ? "До сплати 0" : checkoutPaymentInfo[active?.provider_id ?? ""]?.title || active?.provider_id}
        </p>
      )}
    </section>
  )
}
