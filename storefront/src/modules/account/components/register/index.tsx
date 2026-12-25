import { signup } from "@lib/data/customer"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useActionState } from "react"

export default function Register() {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div className="account-panel" data-testid="register-page">
      <h1 className="account-title">Створити обліковий запис</h1>
      <form className="grid gap-3" action={formAction}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Ім’я" name="first_name" required autoComplete="given-name" data-testid="first-name-input" />
          <Input label="Прізвище" name="last_name" required autoComplete="family-name" data-testid="last-name-input" />
        </div>
        <Input label="Електронна пошта" name="email" required type="email" autoComplete="email" data-testid="email-input" />
        <Input label="Телефон" name="phone" type="tel" autoComplete="tel" data-testid="phone-input" />
        <Input label="Пароль" name="password" required type="password" autoComplete="new-password" data-testid="password-input" />
        <ErrorMessage error={message} data-testid="register-error" />
        <p className="text-sm text-ui-fg-subtle">
          Створюючи обліковий запис, ви приймаєте{" "}
          <LocalizedClientLink href="/content/privacy-policy" className="account-link">політику конфіденційності</LocalizedClientLink>
          {" "}та <LocalizedClientLink href="/content/terms-of-use" className="account-link">умови користування</LocalizedClientLink>.
        </p>
        <SubmitButton className="account-primary" data-testid="register-button">Зареєструватися</SubmitButton>
      </form>
    </div>
  )
}
