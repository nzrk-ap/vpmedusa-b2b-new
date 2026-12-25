import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Оформлення замовлення",
}

const steps = ["address", "delivery", "payment", "review"]

export default async function Checkout({
  params,
  searchParams,
}: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ step?: string | string[] }>
}) {
  const { countryCode } = await params
  const { step } = await searchParams
  const cart = await retrieveCart()

  if (!cart?.items?.length) {
    redirect(`/${countryCode}/cart`)
  }

  const nextStep = !cart.shipping_address?.address_1 || !cart.billing_address?.address_1 || !cart.email
    ? "address"
    : !cart.shipping_methods?.length
      ? "delivery"
      : cart.total === 0 || cart.payment_collection?.payment_sessions?.some((session) => session.status === "pending")
        ? "review"
        : "payment"
  const requested = typeof step === "string" ? steps.indexOf(step) : -1
  if (requested < 0 || requested > steps.indexOf(nextStep)) {
    redirect(`/${countryCode}/checkout?step=${nextStep}`)
  }

  const customer = await retrieveCustomer()

  return (
    <div className="porto-container py-6 sm:py-10">
      <h1 className="mb-5 text-2xl font-bold sm:text-3xl">Оформлення замовлення</h1>
      <div className="checkout-layout">
        <CheckoutSummary cart={cart} />
        <div className="checkout-form">
          <PaymentWrapper cart={cart}>
            <CheckoutForm cart={cart} customer={customer} />
          </PaymentWrapper>
        </div>
      </div>
    </div>
  )
}
