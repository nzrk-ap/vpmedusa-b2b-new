"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import type { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, useSearchParams } from "next/navigation"
import { useRef, useState } from "react"
import MobileActions from "./mobile-actions"
import ProductPrice from "../product-price"

function optionsAsKeymap(variantOptions: HttpTypes.StoreProductVariant["options"]) {
  const values: Record<string, string> = {}
  for (const option of variantOptions ?? []) {
    if (option.option_id && typeof option.value === "string") values[option.option_id] = option.value
  }
  return values
}

export default function ProductActions({ product }: { product: HttpTypes.StoreProduct }) {
  const searchParams = useSearchParams()
  const { countryCode } = useParams<{ countryCode: string }>()
  const variants = product.variants ?? []
  const variantId = searchParams.get("v_id")
  const selectedVariant = variants.find(variant => variant.id === variantId) ?? (variants.length === 1 ? variants[0] : undefined)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const inView = useIntersection(actionsRef, "0px")
  const options = selectedVariant ? optionsAsKeymap(selectedVariant.options) : draft

  const setOptionValue = (optionId: string, value: string) => {
    const nextOptions = { ...options, [optionId]: value }
    const variant = variants.find(candidate => isEqual(optionsAsKeymap(candidate.options), nextOptions))
    const url = new URL(window.location.href)

    setError(null)
    setDraft(variant ? {} : nextOptions)
    if (variant) url.searchParams.set("v_id", variant.id)
    else url.searchParams.delete("v_id")
    if (url.href !== window.location.href) window.history.replaceState(null, "", url)
  }

  const inStock = !!selectedVariant && (
    !selectedVariant.manage_inventory || selectedVariant.allow_backorder || (selectedVariant.inventory_quantity ?? 0) > 0
  )
  const canAdd = inStock && !isAdding
  const actionLabel = !selectedVariant ? "Виберіть варіант" : inStock ? "До кошика" : "Немає в наявності"

  const handleAddToCart = async () => {
    if (!selectedVariant || !canAdd) return

    setError(null)
    setIsAdding(true)
    try {
      await addToCart({ variantId: selectedVariant.id, quantity: 1, countryCode })
    } catch {
      setError("Не вдалося додати товар до кошика. Спробуйте ще раз.")
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-3" ref={actionsRef}>
      {variants.length > 1 && (product.options ?? []).map(option => (
        <OptionSelect key={option.id} option={option} current={options[option.id]}
          updateOption={setOptionValue} title={option.title ?? ""} data-testid="product-options" disabled={isAdding} />
      ))}
      {selectedVariant?.sku && (
        <p data-testid="selected-product-sku" className="break-all font-mono text-xs text-gray-600">Артикул: {selectedVariant.sku}</p>
      )}
      <ProductPrice product={product} variant={selectedVariant} />
      <Button type="button" onClick={handleAddToCart} disabled={!canAdd}
        variant="primary" className="h-11 w-full bg-[#0155b5] text-white hover:bg-[#014a9c]"
        isLoading={isAdding} data-testid="add-product-button"
      >
        {actionLabel}
      </Button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <MobileActions product={product} variant={selectedVariant} options={options} updateOptions={setOptionValue}
        handleAddToCart={handleAddToCart} isAdding={isAdding} show={!inView} optionsDisabled={isAdding}
        canAdd={canAdd} actionLabel={actionLabel} error={error}
      />
    </div>
  )
}
