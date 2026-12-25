"use client"

import { resolveTransferRequest } from "@lib/data/orders"
import { Button } from "@medusajs/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useRef, useState, useTransition } from "react"

type Decision = "accept" | "decline"

export default function TransferActions({ id, token, decision }: {
  id: string
  token: string
  decision?: Decision
}) {
  const [pending, startTransition] = useTransition()
  const inFlight = useRef(false)
  const [selected, setSelected] = useState<Decision>()
  const [done, setDone] = useState<Decision>()
  const [error, setError] = useState<string | null>(null)

  function submit(action: Decision) {
    if (inFlight.current) return
    inFlight.current = true
    setSelected(action)
    setError(null)
    startTransition(async () => {
      try {
        const result = await resolveTransferRequest(id, token, action)
        if (result.success) setDone(action)
        else setError(result.error)
      } catch {
        setError("Не вдалося опрацювати запит. Спробуйте ще раз.")
      } finally {
        inFlight.current = false
      }
    })
  }

  if (done) {
    return (
      <div className="grid gap-3">
        <p role="status" className="text-green-700" data-testid="transfer-result">
          {done === "accept" ? "Замовлення успішно передано." : "Передачу замовлення відхилено."}
        </p>
        <LocalizedClientLink href="/account/orders" className="account-link">До замовлень</LocalizedClientLink>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {decision !== "decline" && (
          <Button type="button" className="account-primary" disabled={pending} isLoading={pending && selected === "accept"} onClick={() => submit("accept")} data-testid="accept-transfer">
            Підтвердити передачу
          </Button>
        )}
        {decision !== "accept" && (
          <Button type="button" variant="secondary" className="min-h-10" disabled={pending} isLoading={pending && selected === "decline"} onClick={() => submit("decline")} data-testid="decline-transfer">
            Відхилити передачу
          </Button>
        )}
      </div>
      <ErrorMessage error={error} data-testid="order-transfer-error" />
    </>
  )
}
