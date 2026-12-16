import { Metadata } from "next"

import LoginTemplate from "@modules/account/templates/login-template"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Medusa Store account.",
}

export default async function Login() {
  const customer = await retrieveCustomer().catch(() => null)
  return customer ? null : <LoginTemplate />
}
