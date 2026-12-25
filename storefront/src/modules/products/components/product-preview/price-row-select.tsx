"use client"

import { useOffer } from "@lib/context/offer-context"
import OfferQuantity from "@modules/store/components/offer-quantity"

export default function PriceRowSelect({
  id,
  sku,
  title,
  price,
  currency,
}: {
  id: string
  sku: string
  title: string
  price: number
  currency: string
}) {
  const { isSelected, getQty, toggle, setQty } = useOffer()
  const selected = isSelected(sku)
  const qty = getQty(sku)

  return (
    <div className="catalog-price-controls offer-controls flex items-center gap-2">
      <OfferQuantity
        sku={sku}
        quantity={qty}
        disabled={!selected}
        onChange={(quantity) => setQty(sku, quantity)}
      />
      <label className="flex h-10 w-10 cursor-pointer items-center justify-center small:h-8 small:w-8">
        <input
          type="checkbox"
          aria-label={`Вибрати ${sku} для комерційної пропозиції`}
          checked={selected}
          onChange={event => toggle({ id, sku, title, price, currency }, event.target.checked)}
          className="h-4 w-4 cursor-pointer accent-[#0155b5]"
        />
      </label>
    </div>
  )
}
