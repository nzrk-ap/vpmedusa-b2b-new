import LocalizedClientLink from "@modules/common/components/localized-client-link"

const EmptyCartMessage = () => {
  return (
    <div className="rounded border border-ui-border-base bg-ui-bg-subtle px-4 py-10 text-center" data-testid="empty-cart-message">
      <p className="mb-4 text-ui-fg-subtle">Ваш кошик порожній.</p>
      <LocalizedClientLink href="/catalog" className="cart-button cart-button-primary">
        Перейти до каталогу
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
