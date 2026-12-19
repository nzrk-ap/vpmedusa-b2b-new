import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function TopBar() {
  return (
    <div className="border-b border-gray-200 bg-gray-100">
      <div className="content-container flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-xs text-gray-700">
        <span>Безкоштовна доставка від 2000 грн</span>
        <LocalizedClientLink href="/offer" className="font-semibold hover:underline">
          Комерційна пропозиція
        </LocalizedClientLink>
      </div>
    </div>
  )
}
