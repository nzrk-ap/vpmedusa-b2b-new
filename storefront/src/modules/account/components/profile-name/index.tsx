"use client"

import { updateCustomer } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import AccountInfo from "../account-info"
import { useAccountForm } from "../use-account-form"

export default function ProfileName({ customer }: { customer: HttpTypes.StoreCustomer }) {
  const { submit, result, pending, clear } = useAccountForm(async (fields) => {
    await updateCustomer({
      first_name: String(fields.get("first_name")),
      last_name: String(fields.get("last_name")),
    })
    return { success: true }
  })

  return (
    <form onSubmit={submit}>
      <AccountInfo label="Ім’я та прізвище" currentInfo={[customer.first_name, customer.last_name].filter(Boolean).join(" ") || "Не вказано"} isSuccess={result?.success} isError={!!result?.error} errorMessage={result?.error ?? undefined} clearState={clear} pending={pending} data-testid="account-name-editor">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Ім’я" name="first_name" autoComplete="given-name" required defaultValue={customer.first_name ?? ""} data-testid="first-name-input" />
          <Input label="Прізвище" name="last_name" autoComplete="family-name" required defaultValue={customer.last_name ?? ""} data-testid="last-name-input" />
        </div>
      </AccountInfo>
    </form>
  )
}
