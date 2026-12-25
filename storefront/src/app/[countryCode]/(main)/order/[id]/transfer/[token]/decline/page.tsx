import TransferTemplate from "@modules/order/templates/transfer-template"

export default async function DeclineTransferPage({ params }: { params: Promise<{ id: string; token: string }> }) {
  const { id, token } = await params
  return <TransferTemplate id={id} token={token} decision="decline" />
}
