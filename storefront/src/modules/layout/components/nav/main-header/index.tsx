import { User } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function MainHeader() {
  return (
    <div className="content-container flex items-center justify-between gap-3 py-4 md:py-6">
      <LocalizedClientLink href="/" className="text-2xl font-bold tracking-tight text-[#0155b5] md:text-3xl">
        ЕлектроПро
      </LocalizedClientLink>
      <LocalizedClientLink href="/account" className="flex items-center gap-2 text-sm font-semibold hover:text-[#0155b5]">
        <User aria-hidden="true" />
        Кабінет
      </LocalizedClientLink>
    </div>
  )
}
