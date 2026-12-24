"use client"

import { addCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import AccountInfo from "../account-info"
import AddressFields from "../address-card/address-fields"
import { useAccountForm } from "../use-account-form"

export default function ProfileBillingAddress({ customer, regions }: {
  customer: HttpTypes.StoreCustomer
  regions: HttpTypes.StoreRegion[]
}) {
  const address = customer.addresses?.find((entry) => entry.is_default_billing)
  const countries = [...new Map(regions.flatMap((region) => region.countries ?? []).map((country) => [country.iso_2, country])).values()]
  const { submit, result, pending, clear } = useAccountForm(async (fields) => {
    const saved = address
      ? await updateCustomerAddress({ addressId: address.id }, fields)
      : await addCustomerAddress({ isDefaultBilling: true }, fields)

    return saved.success ? { success: true } : {
      success: false,
      error: "Не вдалося зберегти платіжну адресу. Перевірте дані й спробуйте ще раз.",
    }
  })
  const info = address
    ? [address.address_1, address.address_2, address.postal_code, address.city, countries.find((country) => country.iso_2 === address.country_code)?.display_name || address.country_code?.toUpperCase()].filter(Boolean).join(", ")
    : "Платіжну адресу ще не додано."

  return (
    <form onSubmit={submit}>
      <AccountInfo label="Платіжна адреса" currentInfo={info} isSuccess={result?.success} isError={!!result?.error} errorMessage={result?.error ?? undefined} clearState={clear} pending={pending} data-testid="account-billing-address-editor">
        <AddressFields countries={countries} address={address} />
      </AccountInfo>
    </form>
  )
}
