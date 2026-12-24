import { retrieveCustomer } from "@lib/data/customer"
import { listRegions } from "@lib/data/regions"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import ProfilePhone from "@modules/account/components/profile-phone"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Профіль",
  description: "Контактні дані та платіжна адреса в кабінеті ЕлектроПро.",
}

export default async function Profile({ params }: { params: Promise<{ countryCode: string }> }) {
  const customer = await retrieveCustomer()
  if (!customer) {
    const { countryCode } = await params
    redirect(`/${countryCode}/account`)
  }
  const regions = await listRegions()

  return (
    <div data-testid="profile-page-wrapper">
      <h1 className="account-title">Профіль</h1>
      <div className="grid gap-3">
        <ProfileName customer={customer} />
        <ProfileEmail customer={customer} />
        <ProfilePhone customer={customer} />
        <ProfileBillingAddress customer={customer} regions={regions ?? []} />
      </div>
    </div>
  )
}
