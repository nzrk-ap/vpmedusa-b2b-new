import { retrieveCustomer } from "@lib/data/customer"
import { getRegion } from "@lib/data/regions"
import AddressBook from "@modules/account/components/address-book"
import { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

export const metadata: Metadata = { title: "Збережені адреси" }

export default async function Addresses({ params }: { params: Promise<{ countryCode: string }> }) {
  const { countryCode } = await params
  const customer = await retrieveCustomer()
  if (!customer) redirect(`/${countryCode}/account`)
  const region = await getRegion(countryCode)
  if (!region) notFound()

  return (
    <div data-testid="addresses-page-wrapper">
      <h1 className="account-title">Збережені адреси</h1>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
