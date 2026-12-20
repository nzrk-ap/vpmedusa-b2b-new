import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "@modules/products/components/product-price"
import PriceRowSelect from "./price-row-select"
import { getProductPrice } from "@lib/util/get-product-price"
import { stripSkuFromTitle } from "@lib/util/strip-sku-from-title"

export default function ProductPreview({
  product,
  region,
  viewMode = "grid",
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  viewMode?: "grid" | "list" | "price"
}) {
  const variant0 = product.variants?.[0]
  const sku = variant0?.sku
  const meta = product.metadata || {}

  // Фото: спочатку Strapi URL, потім Medusa thumbnail
  const imageUrl = (meta.strapi_image_url as string) || product.thumbnail || null
  const brand    = (meta.strapi_brand as string)  || null
  const series   = (meta.strapi_series as string) || null

  // Артикул вже показується окремою колонкою — прибираємо його дублікат
  // з кінця назви товару ("..., EPH5000121")
  const cleanTitle = stripSkuFromTitle(product.title, sku)

  // --- РЕЖИМ ПРАЙСУ (список у стилі jung.in.ua, тони Porto) ---
  if (viewMode === "price") {
    const { variantPrice } = variant0
      ? getProductPrice({ product, variantId: variant0.id })
      : { variantPrice: null }

    const qty = variant0?.inventory_quantity ?? null
    const manageInventory = variant0?.manage_inventory ?? true
    const inStock = !manageInventory || qty === null || qty > 0

    return (
      <div className="catalog-price-row group">
        <LocalizedClientLink
          href={`/products/${product.handle}`}
          className="catalog-price-link"
        >
          {/* Артикул — більший і виділений (чорний, не синій) */}
          <div className="catalog-price-sku">
            <span className="text-[13px] font-bold text-gray-900 tracking-tight">{sku}</span>
          </div>

          {/* Фото + назва */}
          <div className="catalog-price-photo relative h-9 w-9 bg-ui-bg-subtle rounded overflow-hidden relative border border-ui-border-base">
            <Thumbnail thumbnail={imageUrl} size="square" />
          </div>
          <div className="catalog-price-name">
            <span className="block text-[12.5px] font-medium text-ui-fg-base font-sans group-hover:text-blue-700">
              {cleanTitle}
            </span>
          </div>

          {/* Статус наявності */}
          <div className="catalog-price-stock text-xs font-semibold">
            {inStock ? (
              <span className="text-emerald-600">В наявності</span>
            ) : (
              <span className="text-red-500">Немає в наявності</span>
            )}
          </div>

          {/* Ціна */}
          <div className="catalog-price-amount">
            {variant0 && variantPrice ? <PreviewPrice product={product} variant={variant0} /> : <span className="text-xs text-gray-600">Ціну уточнюйте</span>}
          </div>
        </LocalizedClientLink>

        {sku && variantPrice && (
          <PriceRowSelect
            id={product.id}
            sku={sku}
            title={cleanTitle}
            price={variantPrice.calculated_price_number}
            currency={variantPrice.currency_code}
          />
        )}
      </div>
    )
  }

  // --- РЕЖИМ СПИСКУ ---
  if (viewMode === "list") {
    return (
      <LocalizedClientLink href={`/products/${product.handle}`} className="group w-full block">
        <div className="flex gap-4 items-center border-b border-ui-border-base pb-4 hover:bg-gray-50 transition-colors">
          <div className="w-24 h-24 flex-shrink-0 bg-ui-bg-subtle rounded-md overflow-hidden relative">
            <Thumbnail thumbnail={imageUrl} size="square" />
          </div>
          <div className="flex-1 flex flex-col justify-center min-w-0">
            <span className="break-words text-[10px] text-ui-fg-muted uppercase font-bold tracking-widest">{sku}</span>
            {(brand || series) && (
              <span className="text-[10px] text-ui-fg-muted">{[brand, series].filter(Boolean).join(" / ")}</span>
            )}
            <h3 className="break-words text-sm font-bold text-ui-fg-base group-hover:text-blue-600 uppercase line-clamp-2 font-sans">
              {cleanTitle}
            </h3>
            <div className="mt-2 text-blue-700 font-bold text-sm">
              {variant0 && <PreviewPrice product={product} variant={variant0} />}
            </div>
          </div>
        </div>
      </LocalizedClientLink>
    )
  }

  // --- СТАНДАРТНИЙ РЕЖИМ (GRID) ---
  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="group block w-full">
      <div className="flex flex-col border border-transparent group-hover:border-ui-border-base rounded-lg p-2 transition-all h-full bg-white">
        <div className="relative w-full aspect-square bg-ui-bg-subtle rounded-md overflow-hidden mb-3">
          <Thumbnail thumbnail={imageUrl} size="square" />
        </div>

        <div className="flex flex-col justify-between flex-1">
          <div className="flex flex-col gap-y-1">
            <span className="break-words text-[10px] text-ui-fg-muted uppercase font-mono tracking-tight">{sku}</span>
            {(brand || series) && (
              <span className="text-[10px] text-ui-fg-muted">{[brand, series].filter(Boolean).join(" · ")}</span>
            )}
            <span className="text-sm font-semibold text-ui-fg-base uppercase line-clamp-2 font-sans min-h-[40px]">
              {cleanTitle}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-1 border-t border-ui-border-base pt-2">
            <span className="text-[10px] text-ui-fg-muted uppercase font-bold font-sans">Ціна</span>
            <div className="min-w-0 max-w-full break-words font-sans text-sm font-bold text-blue-700 [&>div]:max-w-full">
              {variant0 && <PreviewPrice product={product} variant={variant0} />}
            </div>
          </div>
        </div>
      </div>
    </LocalizedClientLink>
  )
}
