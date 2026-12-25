import { retrieveCustomer } from "@lib/data/customer"
import { listOrders, retrieveOrder } from "@lib/data/orders"
import OrderDetailsTemplate from "@modules/order/templates/order-details-template"
import { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

export const metadata: Metadata = { title: "Деталі замовлення" }

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string; countryCode: string }>
}) {
  const { id, countryCode } = await params
  const customer = await retrieveCustomer()
  if (!customer) redirect(`/${countryCode}/account`)

  const matches = await listOrders(1, 0, { id }).catch(() => [])
  if (!matches.some((match) => match.id === id)) notFound()

  const order = await retrieveOrder(id, true).catch(() => null)
  if (!order || order.customer_id !== customer.id) notFound()
  return <OrderDetailsTemplate order={order} />
}
