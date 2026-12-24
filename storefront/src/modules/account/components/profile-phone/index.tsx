"use client"

import { updateCustomer } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import AccountInfo from "../account-info"
import { useAccountForm } from "../use-account-form"

export default function ProfilePhone({ customer }: { customer: HttpTypes.StoreCustomer }) {
  const { submit, result, pending, clear } = useAccountForm(async (fields) => {
    await updateCustomer({ phone: String(fields.get("phone")) })
    return { success: true }
  })

  return (
    <form onSubmit={submit}>
      <AccountInfo label="Телефон" currentInfo={customer.phone || "Не вказано"} isSuccess={result?.success} isError={!!result?.error} errorMessage={result?.error ?? undefined} clearState={clear} pending={pending} data-testid="account-phone-editor">
        <Input label="Телефон" name="phone" type="tel" autoComplete="tel" defaultValue={customer.phone ?? ""} data-testid="phone-input" />
      </AccountInfo>
    </form>
  )
}
