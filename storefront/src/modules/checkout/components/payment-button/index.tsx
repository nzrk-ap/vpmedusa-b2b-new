"use client"

import { isManual, isStripeLike } from "@lib/constants"
import { placeOrder } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import { useParams } from "next/navigation"
import { useRef, useState } from "react"
import ErrorMessage from "../error-message"

type PaymentSession = NonNullable<NonNullable<HttpTypes.StoreCart["payment_collection"]>["payment_sessions"]>[number]

export default function PaymentButton({ cart }: { cart: HttpTypes.StoreCart }) {
  const session = cart.payment_collection?.payment_sessions?.find(
    (payment) => payment.status === "pending"
  )

  if (session && isStripeLike(session.provider_id) && cart.total !== 0) {
    return <StripePaymentButton cart={cart} session={session} />
  }
  if (cart.total === 0 || isManual(session?.provider_id)) {
    return <PlaceOrderButton errorTestId="manual-payment-error-message" />
  }
  return <ErrorMessage error="Виберіть доступний спосіб оплати." />
}

function PlaceOrderButton({
  authorize,
  disabled,
  errorTestId,
}: {
  authorize?: () => Promise<string | undefined>
  disabled?: boolean
  errorTestId: string
}) {
  const { countryCode } = useParams<{ countryCode: string }>()
  const inFlight = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()

  async function submit() {
    if (inFlight.current) return
    inFlight.current = true
    setPending(true)
    setError(undefined)

    try {
      const paymentError = await authorize?.()
      if (paymentError) {
        setError(paymentError)
        return
      }
      const result = await placeOrder(countryCode)
      setError(result?.error)
    } catch {
      setError("Не вдалося оформити замовлення. Спробуйте ще раз.")
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  return (
    <>
      <Button
        type="button"
        className="checkout-action"
        disabled={disabled || pending}
        isLoading={pending}
        onClick={submit}
        data-testid="submit-order-button"
      >
        Підтвердити замовлення
      </Button>
      <ErrorMessage error={error} data-testid={errorTestId} />
    </>
  )
}

function StripePaymentButton({
  cart,
  session,
}: {
  cart: HttpTypes.StoreCart
  session: PaymentSession
}) {
  const stripe = useStripe()
  const elements = useElements()
  const authorized = useRef(false)
  const billing = cart.billing_address

  async function authorize() {
    if (authorized.current) return

    const card = elements?.getElement("card")
    const secret = session.data.client_secret
    if (!stripe || !card || typeof secret !== "string") {
      return "Платіжні дані недоступні. Поверніться до кроку оплати."
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(secret, {
      payment_method: {
        card,
        billing_details: {
          name: [billing?.first_name, billing?.last_name].filter(Boolean).join(" "),
          address: {
            city: billing?.city ?? undefined,
            country: billing?.country_code ?? undefined,
            line1: billing?.address_1 ?? undefined,
            line2: billing?.address_2 ?? undefined,
            postal_code: billing?.postal_code ?? undefined,
            state: billing?.province ?? undefined,
          },
          email: cart.email,
          phone: billing?.phone ?? undefined,
        },
      },
    })
    const status = (paymentIntent ?? error?.payment_intent)?.status
    if (status === "requires_capture" || status === "succeeded") {
      authorized.current = true
      return
    }
    return error?.message || "Не вдалося підтвердити оплату. Спробуйте ще раз."
  }

  return (
    <PlaceOrderButton
      authorize={authorize}
      disabled={!stripe || !elements}
      errorTestId="stripe-payment-error-message"
    />
  )
}
