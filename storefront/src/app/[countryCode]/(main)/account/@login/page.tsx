import { Metadata } from "next"

import LoginTemplate from "@modules/account/templates/login-template"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Вхід до кабінету",
  description: "Увійдіть до кабінету ЕлектроПро.",
}

export default async function Login() {
  const customer = await retrieveCustomer().catch(() => null)
  return customer ? null : <LoginTemplate />
}
