import { Metadata } from "next"

import Overview from "@modules/account/components/overview"
import { retrieveCustomer } from "@lib/data/customer"
import { listOrders } from "@lib/data/orders"

export const metadata: Metadata = {
  title: "Особистий кабінет",
  description: "Огляд облікового запису ЕлектроПро.",
}

export default async function OverviewTemplate() {
  const customer = await retrieveCustomer().catch(() => null)
  if (!customer) return null

  const orders = (await listOrders().catch(() => null)) || null

  return <Overview customer={customer} orders={orders} />
}
