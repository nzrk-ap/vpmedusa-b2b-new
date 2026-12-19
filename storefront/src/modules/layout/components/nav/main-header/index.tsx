import { User } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import StorefrontSearchForm from "@modules/common/components/storefront-search-form"

export default function MainHeader({ countryCode }: { countryCode: string }) {
  return (
    <div className="content-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4 md:grid-cols-[auto_minmax(0,38rem)_auto] md:justify-between md:gap-6 md:py-6">
      <LocalizedClientLink href="/" className="text-2xl font-bold tracking-tight text-[#0155b5] md:text-3xl">
        ЕлектроПро
      </LocalizedClientLink>
      <div className="col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1">
        <StorefrontSearchForm countryCode={countryCode} />
      </div>
      <LocalizedClientLink href="/account" className="flex items-center gap-2 text-sm font-semibold hover:text-[#0155b5]">
        <User aria-hidden="true" />
        Кабінет
      </LocalizedClientLink>
    </div>
  )
}
