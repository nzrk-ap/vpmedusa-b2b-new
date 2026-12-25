import { login } from "@lib/data/customer"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState, useState } from "react"

export default function Login() {
  const [message, formAction] = useActionState(login, null)
  const [email, setEmail] = useState("")

  return (
    <div className="account-panel" data-testid="login-page">
      <h1 className="account-title">Вхід до кабінету</h1>
      <form className="grid gap-3" action={formAction}>
        <Input label="Електронна пошта" name="email" type="email" autoComplete="email" required data-testid="email-input" value={email} onChange={(event) => setEmail(event.currentTarget.value)} />
        <Input label="Пароль" name="password" type="password" autoComplete="current-password" required data-testid="password-input" />
        <ErrorMessage error={message} data-testid="login-error-message" />
        <SubmitButton data-testid="sign-in-button" className="account-primary">Увійти</SubmitButton>
      </form>
    </div>
  )
}
