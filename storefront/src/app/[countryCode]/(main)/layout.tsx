import { Metadata } from "next"
import { listCartOptions, retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getBaseURL } from "@lib/util/env"
import { StoreCartShippingOption } from "@medusajs/types"
import CartMismatchBanner from "@modules/layout/components/cart-mismatch-banner"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"
import FreeShippingPriceNudge from "@modules/shipping/components/free-shipping-price-nudge"
import { OfferProvider } from "@lib/context/offer-context"
import OfferBar from "@modules/store/components/offer-bar"

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

// У Next.js 15 Props для Layout мають Promise params
interface PageLayoutProps {
  children: React.ReactNode
  params: Promise<{ countryCode: string }>
}

export default async function PageLayout(props: PageLayoutProps) {
  // Очікуємо параметри, щоб Next.js знав, у якому ми регіоні
  const params = await props.params
  const { countryCode } = params

  const customer = await retrieveCustomer().catch(() => null)
  const cart = await retrieveCart().catch(() => null)
  let shippingOptions: StoreCartShippingOption[] = []

  if (cart) {
    const { shipping_options } = await listCartOptions().catch(() => ({ shipping_options: [] }))
    shippingOptions = shipping_options
  }

  return (
    <OfferProvider>
      <Nav />

      {customer && cart && (
        <CartMismatchBanner customer={customer} cart={cart} />
      )}

      {cart && (
        <FreeShippingPriceNudge
          variant="popup"
          cart={cart}
          shippingOptions={shippingOptions}
        />
      )}

      <main className="relative pb-14">
        {props.children}
      </main>

      <OfferBar />

      <Footer />
    </OfferProvider>
  )
}
