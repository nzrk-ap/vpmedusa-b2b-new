import { retrieveCustomer } from "@lib/data/customer"
import AccountShell from "@modules/account/templates/account-layout"

export default async function AccountLayout({
  children,
  dashboard,
  login,
}: {
  children: React.ReactNode
  dashboard: React.ReactNode
  login: React.ReactNode
}) {
  const customer = await retrieveCustomer()

  return (
    <section className="account-page bg-white">
      {customer ? (
        <AccountShell>{children}{dashboard}</AccountShell>
      ) : (
        <>{children}{dashboard}{login}</>
      )}
    </section>
  )
}
