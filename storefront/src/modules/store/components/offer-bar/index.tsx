"use client"

import { useOffer } from "@lib/context/offer-context"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useSelectedLayoutSegments } from "next/navigation"

export default function OfferBar() {
  const { count, totals } = useOffer()
  const [section] = useSelectedLayoutSegments()

  if (count === 0 || section === "offer") return null

  return (
    <aside
      aria-label="Комерційна пропозиція"
      className={`offer-bar offer-controls sticky bottom-0 z-30 border-t border-ui-border-base bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.08)] ${section === "products" ? "hidden lg:block" : ""}`}
    >
      <div className="porto-container flex items-center justify-between gap-3 py-2.5">
        <div className="min-w-0 text-xs sm:text-sm" aria-live="polite">
          <p>Обрано позицій: <strong>{count}</strong></p>
          <ul className="flex max-h-14 flex-wrap gap-x-3 overflow-y-auto font-semibold tabular-nums text-[#0155b5]">
            {Array.from(totals, ([currency, amount]) => (
              <li key={currency} className="[overflow-wrap:anywhere]">
                {convertToLocale({ amount, currency_code: currency })}
              </li>
            ))}
          </ul>
        </div>
        <LocalizedClientLink href="/offer" className="offer-button offer-button-primary shrink-0">
          Переглянути КП
        </LocalizedClientLink>
      </div>
    </aside>
  )
}
