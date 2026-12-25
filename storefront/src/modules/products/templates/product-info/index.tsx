import { HttpTypes } from "@medusajs/types"
import { Text } from "@medusajs/ui"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  const meta = product.metadata || {}

  const brand        = (meta.strapi_brand as string)        || null
  const series       = (meta.strapi_series as string)       || null
  const color        = (meta.strapi_color as string)        || null
  const ipProtection = (meta.strapi_ip_protection as string) || null
  const shortDesc     = (meta.strapi_short_description as string) || null

  return (
    <div id="product-info">
      <div className="flex flex-col gap-y-4 [overflow-wrap:anywhere]">

        {/* Бренд / серія / колір / ступінь захисту */}
        {(brand || series || color || ipProtection) && (
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-ui-fg-subtle">
            {brand        && <span><span className="font-semibold">Бренд:</span> {brand}</span>}
            {series       && <span><span className="font-semibold">Серія:</span> {series}</span>}
            {color        && <span><span className="font-semibold">Колір:</span> {color}</span>}
            {ipProtection && <span><span className="font-semibold">Ступінь захисту:</span> {ipProtection}</span>}
          </div>
        )}

        {/* Короткий опис */}
        {shortDesc && (
          <Text
            className="text-sm text-ui-fg-subtle"
            data-testid="product-short-description"
          >
            {shortDesc}
          </Text>
        )}

        {/* Повний опис */}
        {product.description && (
          <Text
            className="text-medium text-ui-fg-subtle whitespace-pre-line"
            data-testid="product-description"
          >
            {product.description}
          </Text>
        )}

      </div>
    </div>
  )
}

export default ProductInfo
