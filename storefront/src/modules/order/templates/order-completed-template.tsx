import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { cookies } from "next/headers"
import Help from "../components/help"
import Items from "../components/items"
import OnboardingCta from "../components/onboarding-cta"
import OrderDetails from "../components/order-details"
import OrderSummary from "../components/order-summary"
import PaymentDetails from "../components/payment-details"
import ShippingDetails from "../components/shipping-details"

export default async function OrderCompletedTemplate({ order }: { order: HttpTypes.StoreOrder }) {
  const isOnboarding = (await cookies()).get("_medusa_onboarding")?.value === "true"

  return (
    <div className="order-page porto-container py-6 sm:py-10" data-testid="order-complete-container">
      {isOnboarding && <OnboardingCta orderId={order.id} />}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Замовлення прийнято</h1>
        <LocalizedClientLink href="/catalog" className="account-secondary" data-testid="confirmation-catalog-link">Продовжити покупки</LocalizedClientLink>
      </div>
      <OrderDetails order={order} />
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
