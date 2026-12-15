"use client"

import { useState } from "react"
import { useOffer } from "@lib/context/offer-context"
import { convertToLocale } from "@lib/util/money"

export default function OfferPage() {
  const { items, total, setQty, remove, clear } = useOffer()
  const [client, setClient] = useState("")
  const list = Object.values(items)
  const currency = list[0]?.currency || "uah"

  if (list.length === 0) {
    return (
      <div className="content-container py-16 text-center">
        <p className="text-ui-fg-muted">
          Ви ще не обрали жодної позиції. Поверніться в каталог і відмітьте товари галочкою в прайс-списку.
        </p>
      </div>
    )
  }

  return (
    <div className="content-container py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6 print:hidden">
        <h1 className="text-xl font-bold uppercase">Комерційна пропозиція</h1>
        <div className="flex gap-x-2">
          <button
            onClick={() => window.print()}
            className="bg-blue-700 hover:bg-blue-800 text-white text-[13px] font-semibold uppercase px-4 py-2 rounded-sm"
          >
            Друк / Зберегти PDF
          </button>
          <button
            onClick={clear}
            className="border border-ui-border-base hover:bg-gray-50 text-[13px] font-semibold uppercase px-4 py-2 rounded-sm"
          >
            Очистити
          </button>
        </div>
      </div>

      <div className="mb-6 print:hidden">
        <label className="block text-[12px] font-semibold uppercase text-ui-fg-muted mb-1">
          Клієнт / компанія (необов&apos;язково)
        </label>
        <input
          value={client}
          onChange={(e) => setClient(e.target.value)}
          placeholder="Напр.: ТОВ «Замовник»"
          className="w-full max-w-sm border border-ui-border-base rounded-sm px-3 py-2 text-sm"
        />
      </div>

      {client && <p className="mb-4 font-semibold">Комерційна пропозиція для: {client}</p>}

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-ui-border-base text-left uppercase text-[11px] text-ui-fg-muted">
            <th className="py-2 pr-2">Артикул</th>
            <th className="py-2 pr-2">Назва</th>
            <th className="py-2 pr-2 text-right">Ціна</th>
            <th className="py-2 pr-2 text-center print:table-cell">К-сть</th>
            <th className="py-2 pr-2 text-right">Сума</th>
            <th className="py-2 pl-2 print:hidden"></th>
          </tr>
        </thead>
        <tbody>
          {list.map((item) => (
            <tr key={item.sku} className="border-b border-ui-border-base">
              <td className="py-2 pr-2 font-mono text-[12px] text-ui-fg-muted">{item.sku}</td>
              <td className="py-2 pr-2">{item.title}</td>
              <td className="py-2 pr-2 text-right whitespace-nowrap">
                {convertToLocale({ amount: item.price, currency_code: item.currency })}
              </td>
              <td className="py-2 pr-2 text-center">
                <input
                  type="number"
                  min={1}
                  value={item.qty}
                  onChange={(e) => setQty(item.sku, Number(e.target.value))}
                  className="w-14 text-center border border-ui-border-base rounded-sm py-1 print:border-none"
                />
              </td>
              <td className="py-2 pr-2 text-right font-semibold whitespace-nowrap">
                {convertToLocale({ amount: item.price * item.qty, currency_code: item.currency })}
              </td>
              <td className="py-2 pl-2 text-right print:hidden">
                <button
                  onClick={() => remove(item.sku)}
                  aria-label="Видалити позицію"
                  className="text-ui-fg-muted hover:text-red-600 text-[16px] leading-none"
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end mt-4">
        <div className="text-right">
          <span className="block text-[12px] uppercase text-ui-fg-muted">Разом</span>
          <span className="text-xl font-bold">{convertToLocale({ amount: total, currency_code: currency })}</span>
        </div>
      </div>
    </div>
  )
}
