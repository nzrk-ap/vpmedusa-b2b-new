import TransferActions from "../components/transfer-actions"

export default function TransferTemplate({
  id,
  token,
  decision,
}: {
  id: string
  token: string
  decision?: "accept" | "decline"
}) {
  const title = decision === "accept"
    ? "Підтвердити передачу замовлення"
    : decision === "decline"
      ? "Відхилити передачу замовлення"
      : "Запит на передачу замовлення"

  return (
    <div className="order-page porto-container max-w-2xl py-6 sm:py-10">
      <section className="account-panel grid gap-4" aria-labelledby="transfer-title" data-testid="order-transfer-page">
        <h1 className="text-2xl font-bold" id="transfer-title">{title}</h1>
        <p className="text-sm text-ui-fg-subtle">Ідентифікатор замовлення <span className="font-medium">{id}</span></p>
        <p>Після підтвердження замовлення перейде до облікового запису покупця, який надіслав запит.</p>
        <TransferActions id={id} token={token} decision={decision} />
      </section>
    </div>
  )
}
