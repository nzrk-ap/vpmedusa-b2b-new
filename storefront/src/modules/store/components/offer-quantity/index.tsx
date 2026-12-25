import { useState } from "react"

export default function OfferQuantity({
  sku,
  quantity,
  disabled = false,
  onChange,
}: {
  sku: string
  quantity: number
  disabled?: boolean
  onChange: (quantity: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)

  function step(amount: number) {
    setDraft(null)
    onChange(quantity + amount)
  }

  return (
    <div className="offer-quantity">
      <button type="button" aria-label={`Зменшити кількість ${sku}`}
        disabled={disabled || quantity <= 1} onClick={() => step(-1)}>
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label={`Кількість ${sku}`}
        value={disabled ? quantity : draft ?? quantity}
        disabled={disabled}
        onBlur={() => setDraft(null)}
        onChange={(event) => {
          const value = event.currentTarget.value
          const number = Number(value)
          if (/^\d+$/.test(value) && Number.isSafeInteger(number) && number > 0) {
            setDraft(null)
            onChange(number)
          } else {
            setDraft(value)
          }
        }}
      />
      <button type="button" aria-label={`Збільшити кількість ${sku}`}
        disabled={disabled || quantity >= Number.MAX_SAFE_INTEGER} onClick={() => step(1)}>
        +
      </button>
    </div>
  )
}
