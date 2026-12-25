import { retrieveCustomer } from "@lib/data/customer"
import { listOrders } from "@lib/data/orders"
import OrderOverview from "@modules/account/components/order-overview"
import TransferRequestForm from "@modules/account/components/transfer-request-form"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Замовлення" }

export default async function Orders({ params }: { params: Promise<{ countryCode: string }> }) {
  const customer = await retrieveCustomer()
  if (!customer) {
    const { countryCode } = await params
    redirect(`/${countryCode}/account`)
  }

  const orders = await listOrders().catch(() => null)
  return (
    <div data-testid="orders-page-wrapper">
      <h1 className="account-title">Замовлення</h1>
      <div className="grid gap-4">
        <OrderOverview orders={orders} />
        <TransferRequestForm />
      </div>
    </div>
  )
}
