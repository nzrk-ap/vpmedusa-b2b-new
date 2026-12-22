"use client"

import { useOffer } from "@lib/context/offer-context"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OfferQuantity from "@modules/store/components/offer-quantity"
import { useState } from "react"

const catalogPriceList = "/catalog?view=price"

export default function OfferPage() {
  const { items, count, totals, setQty, remove, clear } = useOffer()
  const [client, setClient] = useState("")

  return (
    <section className="offer-page offer-controls porto-container py-6 sm:py-10" aria-labelledby="offer-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 hidden font-bold print:block">ЕлектроПро</p>
          <h1 id="offer-title" className="text-2xl font-bold text-ui-fg-base sm:text-3xl">
            Комерційна пропозиція
          </h1>
        </div>
        {count > 0 && (
          <div className="flex flex-wrap gap-2 print:hidden">
            <button type="button" className="offer-button offer-button-primary" onClick={() => window.print()}>
              Друк / Зберегти PDF
            </button>
            <button type="button" className="offer-button" onClick={() => {
              clear()
              setClient("")
            }}>
              Очистити
            </button>
          </div>
        )}
      </div>

      {count === 0 ? (
        <div className="rounded border border-ui-border-base bg-ui-bg-subtle px-4 py-8 text-center">
          <p className="mb-4 text-sm text-ui-fg-subtle">Виберіть потрібні артикули в прайс-листі.</p>
          <LocalizedClientLink href={catalogPriceList} className="offer-button offer-button-primary">
            Перейти до прайс-листа
          </LocalizedClientLink>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 print:hidden">
            <div className="w-full max-w-sm">
              <label htmlFor="offer-client" className="mb-1 block text-sm font-medium">
                Клієнт / компанія (необов’язково)
              </label>
              <input
                id="offer-client"
                value={client}
                onChange={(event) => setClient(event.target.value)}
                className="w-full rounded border border-ui-border-base px-3 py-2.5 text-sm"
              />
            </div>
            <LocalizedClientLink href={catalogPriceList} className="offer-button">
              Повернутися до прайс-листа
            </LocalizedClientLink>
          </div>
          {client.trim() && <p className="mb-3 hidden [overflow-wrap:anywhere] print:block">Для: {client.trim()}</p>}

          <table className="offer-table w-full border-collapse text-sm" role="table" aria-labelledby="offer-title">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Артикул</th>
                <th scope="col" role="columnheader">Назва</th>
                <th scope="col" role="columnheader" className="offer-money">Ціна</th>
                <th scope="col" role="columnheader" className="offer-qty">Кількість</th>
                <th scope="col" role="columnheader" className="offer-money">Сума</th>
                <th scope="col" role="columnheader" className="print:hidden"><span className="sr-only">Дії</span></th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {Object.values(items).map(({ sku, title, price, currency, qty }) => (
                <tr key={sku} role="row">
                  <td role="cell" className="offer-sku font-mono text-xs text-ui-fg-subtle">{sku}</td>
                  <td role="cell" className="offer-name font-medium">{title}</td>
                  <td role="cell" className="offer-money">
                    <span className="offer-mobile-label" aria-hidden="true">Ціна</span>
                    {convertToLocale({ amount: price, currency_code: currency })}
                  </td>
                  <td role="cell" className="offer-qty">
                    <span className="offer-mobile-label" aria-hidden="true">Кількість</span>
                    <div className="print:hidden">
                      <OfferQuantity sku={sku} quantity={qty} onChange={(quantity) => setQty(sku, quantity)} />
                    </div>
                    <span className="hidden print:inline">{qty}</span>
                  </td>
                  <td role="cell" className="offer-money font-semibold">
                    <span className="offer-mobile-label" aria-hidden="true">Сума</span>
                    {convertToLocale({ amount: price * qty, currency_code: currency })}
                  </td>
                  <td role="cell" className="offer-remove print:hidden">
                    <button
                      type="button"
                      onClick={() => remove(sku)}
                      aria-label={`Видалити ${sku}`}
                      className="offer-button text-lg hover:text-red-700"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div aria-live="polite" className="offer-summary ml-auto mt-5 w-full max-w-xs rounded bg-ui-bg-subtle p-4">
            <h2 className="mb-2 font-semibold">Разом</h2>
            <dl className="space-y-1 tabular-nums">
              {Array.from(totals, ([currency, amount]) => (
                <div key={currency} className="flex items-baseline justify-between gap-3">
                  <dt className="text-sm uppercase text-ui-fg-subtle">{currency}</dt>
                  <dd className="text-right font-bold [overflow-wrap:anywhere]">
                    {convertToLocale({ amount, currency_code: currency })}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      )}
    </section>
  )
}
