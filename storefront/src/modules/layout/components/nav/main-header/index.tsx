import { PhoneIcon, UserIcon } from "@heroicons/react/24/outline"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import StorefrontSearchForm from "@modules/common/components/storefront-search-form"
import CartButton from "@modules/layout/components/cart-button"

export default function MainHeader({ countryCode }: { countryCode: string }) {
  const supportPhone = process.env.STOREFRONT_SUPPORT_PHONE?.trim()
  const dialNumber = supportPhone?.replace(/[\s().-]/g, "")
  const phoneHref = dialNumber && /^\+?\d{7,15}$/.test(dialNumber) ? `tel:${dialNumber}` : null

  return (
    <div className="content-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4 lg:grid-cols-[auto_minmax(0,38rem)_auto] lg:justify-between lg:gap-6 lg:py-6">
      <LocalizedClientLink href="/" className="min-w-0 text-2xl font-bold tracking-tight text-[#0155b5] md:text-3xl">
        ЕлектроПро
      </LocalizedClientLink>
      <div className="col-span-2 row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">
        <StorefrontSearchForm countryCode={countryCode} />
      </div>
      <nav aria-label="Дії магазину" className="col-start-2 row-start-1 flex items-center text-[#222529] lg:col-start-3 lg:gap-3">
        {phoneHref && (
          <a
            href={phoneHref}
            aria-label={`Зателефонуйте нам ${supportPhone}`}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded px-2 hover:text-[#0155b5] lg:mr-3"
          >
            <PhoneIcon aria-hidden="true" className="size-7 shrink-0 lg:size-8" />
            <span className="hidden whitespace-nowrap leading-tight lg:block">
              <span className="block text-xs font-semibold uppercase text-[#5b626a]">Зателефонуйте нам</span>
              <span className="block text-lg font-bold">{supportPhone}</span>
            </span>
          </a>
        )}
        <LocalizedClientLink
          href="/account"
          aria-label="Кабінет"
          className="inline-flex size-11 items-center justify-center rounded hover:text-[#0155b5]"
        >
          <UserIcon aria-hidden="true" className="size-7 lg:size-8" />
        </LocalizedClientLink>
        <CartButton />
      </nav>
    </div>
  )
}
