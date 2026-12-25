import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded border border-ui-border-base bg-ui-bg-subtle p-3">
      <p className="text-sm font-semibold">Вже маєте обліковий запис?</p>
      <LocalizedClientLink href="/account" className="cart-button" data-testid="sign-in-button">
        Увійти
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
