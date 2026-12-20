"use client"

import { useOffer } from "@lib/context/offer-context"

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
    <div className="catalog-price-controls flex items-center gap-2">
      <div className="flex items-center rounded border border-ui-border-base focus-within:ring-1 focus-within:ring-[#0155b5]">
        <button
          type="button"
          aria-label={`Зменшити кількість ${sku}`}
          className="h-10 w-9 disabled:opacity-40 small:h-8 small:w-6"
          disabled={!selected || qty <= 1}
          onClick={() => setQty(sku, qty - 1)}
        >
          −
        </button>
        <input
          type="number"
          aria-label={`Кількість ${sku}`}
          min={1}
          value={qty}
          disabled={!selected}
          onChange={event => setQty(sku, Number(event.target.value))}
          className="h-10 w-10 border-x border-ui-border-base text-center text-xs disabled:opacity-40 small:h-8 small:w-9 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`Збільшити кількість ${sku}`}
          className="h-10 w-9 disabled:opacity-40 small:h-8 small:w-6"
          disabled={!selected}
          onClick={() => setQty(sku, qty + 1)}
        >
          +
        </button>
      </div>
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
