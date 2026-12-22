"use client"

import { deleteLineItem, updateLineItem } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { useId, useState } from "react"

export default function CartLine({
  item,
  currencyCode,
}: {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
}) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const [draft, setDraft] = useState<string | null>(null)
  const [pending, setPending] = useState<"quantity" | "remove" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const value = draft ?? String(item.quantity)
  const quantity = Number(value)
  const validQuantity =
    /^\d+$/.test(value) && Number.isSafeInteger(quantity) && quantity > 0
  const handle = item.product_handle || item.product?.handle
  const title = item.product_title || item.title
  const variant = item.variant?.title || item.variant_title
  const sku = item.variant?.sku || item.variant_sku
  const identifier = sku || title

  function changeDraft(next: string) {
    setError(null)
    setDraft(next)
  }

  async function mutate(operation: "quantity" | "remove") {
    if (pending) return

    if (operation === "quantity") {
      if (!validQuantity) {
        setError("Введіть цілу кількість від 1.")
        return
      }
      if (quantity === item.quantity) {
        setDraft(null)
        return
      }
    }

    setPending(operation)
    setError(null)

    try {
      if (operation === "quantity") {
        await updateLineItem({ lineId: item.id, quantity })
        setDraft(null)
      } else {
        await deleteLineItem(item.id)
      }
    } catch {
      setError(
        operation === "quantity"
          ? `Не вдалося оновити кількість. У кошику: ${item.quantity} шт. Перевірте наявність або спробуйте ще раз.`
          : "Не вдалося видалити товар. Спробуйте ще раз."
      )
    } finally {
      setPending(null)
    }
  }

  const product = (
    <>
      <div className="w-16 shrink-0" aria-hidden="true">
        <Thumbnail
          thumbnail={item.thumbnail}
          images={item.product?.images ?? item.variant?.product?.images}
          size="square"
        />
      </div>
      <span className="min-w-0">
        <span
          className="block font-semibold [overflow-wrap:anywhere]"
          data-testid="product-title"
        >
          {title}
        </span>
        {variant && (
          <span
            className="block text-xs text-ui-fg-subtle [overflow-wrap:anywhere]"
            data-testid="product-variant"
          >
            {variant}
          </span>
        )}
        {sku && (
          <span className="block text-xs text-ui-fg-subtle [overflow-wrap:anywhere]">
            Артикул: {sku}
          </span>
        )}
      </span>
    </>
  )

  return (
    <li className="cart-line" data-testid="product-row">
      {handle ? (
        <LocalizedClientLink
          href={`/products/${handle}`}
          className="cart-line-product hover:text-[#0155b5]"
        >
          {product}
        </LocalizedClientLink>
      ) : (
        <div className="cart-line-product">{product}</div>
      )}
      <div className="cart-line-unit cart-line-money">
        <span className="cart-line-label">Ціна за шт.</span>
        <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} />
      </div>
      <form
        className="cart-line-quantity"
        onSubmit={(event) => {
          event.preventDefault()
          void mutate("quantity")
        }}
      >
        <label htmlFor={inputId} className="cart-line-label">
          Кількість <span className="sr-only">{identifier}</span>
        </label>
        <div className="cart-quantity">
          <button
            type="button"
            aria-label={`Зменшити кількість ${identifier}`}
            disabled={!!pending || !validQuantity || quantity <= 1}
            onClick={() => changeDraft(String(quantity - 1))}
          >
            −
          </button>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            value={value}
            onChange={(event) => changeDraft(event.currentTarget.value)}
            aria-invalid={!!error && !validQuantity}
            aria-describedby={error ? errorId : undefined}
            disabled={!!pending}
            data-testid="product-select-button"
          />
          <button
            type="button"
            aria-label={`Збільшити кількість ${identifier}`}
            disabled={!!pending || !validQuantity || quantity >= Number.MAX_SAFE_INTEGER}
            onClick={() => changeDraft(String(quantity + 1))}
          >
            +
          </button>
        </div>
        <button
          type="submit"
          className="cart-quantity-action"
          disabled={!!pending || value === String(item.quantity)}
        >
          {pending === "quantity" ? "Оновлення…" : "Оновити"}
        </button>
      </form>
      <div className="cart-line-total cart-line-money">
        <span className="cart-line-label">Сума</span>
        <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
      </div>
      <button
        type="button"
        className="cart-line-remove cart-quantity-action"
        aria-label={`Видалити ${identifier}`}
        aria-describedby={error ? errorId : undefined}
        disabled={!!pending}
        onClick={() => void mutate("remove")}
        data-testid="product-delete-button"
      >
        {pending === "remove" ? "Видалення…" : "Видалити"}
      </button>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="cart-line-error"
          data-testid="product-error-message"
        >
          {error}
        </p>
      )}
    </li>
  )
}
