"use client"

import { Table, Text } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

const Item = ({
  item,
  currencyCode,
}: {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
}) => (
  <Table.Row className="w-full" data-testid="product-row">
    <Table.Cell className="!pl-0 pr-2 text-left">
      <div className="flex min-w-0 items-center gap-2">
        <div className="w-10 shrink-0 sm:w-12" aria-hidden="true">
          <Thumbnail
            thumbnail={item.thumbnail}
            images={item.product?.images ?? item.variant?.product?.images}
            size="square"
          />
        </div>
        <div className="min-w-0">
          <LocalizedClientLink href={`/products/${item.product_handle}`} data-testid="product-title">
            {item.product_title || item.title}
          </LocalizedClientLink>
          {(item.variant?.title || item.variant_title) && (
            <p className="text-xs text-ui-fg-subtle" data-testid="product-variant">
              {item.variant?.title || item.variant_title}
            </p>
          )}
        </div>
      </div>
    </Table.Cell>
    <Table.Cell className="!pr-0">
      <span className="!pr-0 flex flex-col items-end h-full justify-center">
        <span className="flex flex-wrap justify-end gap-x-1 text-right">
          <Text className="text-ui-fg-muted">{item.quantity} ×</Text>
          <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} />
        </span>
        <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
      </span>
    </Table.Cell>
  </Table.Row>
)

export default Item
