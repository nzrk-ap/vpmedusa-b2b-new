import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="checkout-page min-h-screen">
      <header className="border-b border-ui-border-base bg-white">
        <nav className="porto-container flex min-h-16 flex-wrap items-center justify-between gap-3 py-3" aria-label="Навігація оформлення замовлення">
          <LocalizedClientLink href="/" className="text-xl font-bold text-[#0155b5] sm:text-2xl" data-testid="store-link">
            ЕлектроПро
          </LocalizedClientLink>
          <LocalizedClientLink href="/cart" className="checkout-edit inline-flex min-h-10 items-center" data-testid="back-to-cart-link">
            До кошика
          </LocalizedClientLink>
        </nav>
      </header>
      <main data-testid="checkout-container">{children}</main>
    </div>
  )
}
