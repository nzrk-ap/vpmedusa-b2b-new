"use client"

import { createTransferRequest } from "@lib/data/orders"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState, useState } from "react"

export default function TransferRequestForm() {
  const [id, setId] = useState("")
  const [result, action, pending] = useActionState(createTransferRequest, { success: false, error: null })

  return (
    <section className="account-panel" aria-labelledby="order-transfer-heading">
      <h2 className="mb-2 font-semibold" id="order-transfer-heading">Додати замовлення до кабінету</h2>
      <p className="mb-3 text-sm text-ui-fg-subtle">Введіть ідентифікатор замовлення з підтвердження. Власник отримає запит, який зможе підтвердити або відхилити.</p>
      <form className="grid max-w-xl items-start gap-3 sm:grid-cols-[1fr_auto]" action={action}>
        <Input label="Ідентифікатор замовлення" name="order_id" value={id} onChange={(event) => setId(event.currentTarget.value)} required data-testid="transfer-order-id" />
        <SubmitButton className="account-primary" data-testid="request-transfer">Надіслати запит</SubmitButton>
      </form>
      {!pending && <ErrorMessage error={result.error} data-testid="transfer-request-error" />}
      {!pending && result.success && <p role="status" className="mt-3 text-sm text-green-700" data-testid="transfer-request-success">Запит на передачу замовлення надіслано.</p>}
    </section>
  )
}
