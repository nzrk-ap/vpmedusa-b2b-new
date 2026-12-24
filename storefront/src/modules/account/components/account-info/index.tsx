import { Button } from "@medusajs/ui"
import { useId, useState } from "react"
import { useFormStatus } from "react-dom"

type AccountInfoProps = {
  label: string
  currentInfo: React.ReactNode
  isSuccess?: boolean
  isError?: boolean
  errorMessage?: string
  clearState: () => void
  children?: React.ReactNode
  pending?: boolean
  "data-testid"?: string
}

export default function AccountInfo({
  label,
  currentInfo,
  isSuccess,
  isError,
  clearState,
  errorMessage,
  children,
  pending = false,
  "data-testid": testId,
}: AccountInfoProps) {
  const id = useId()
  const [editing, setEditing] = useState(false)
  const formStatus = useFormStatus()
  const saving = pending || formStatus.pending

  const open = editing && !isSuccess

  return (
    <div className="account-panel" data-testid={testId}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="mb-1 font-semibold">{label}</h2>
          <div className="text-sm text-ui-fg-subtle" data-testid="current-info">{currentInfo}</div>
        </div>
        <button
          type="button"
          className="account-secondary shrink-0"
          aria-expanded={open}
          aria-controls={id}
          disabled={saving}
          data-testid="edit-button"
          onClick={() => {
            clearState()
            setEditing(!open)
          }}
        >
          {open ? "Скасувати" : "Змінити"}
        </button>
      </div>
      {isSuccess && <p className="mt-2 text-sm text-green-700" role="status" data-testid="success-message">Зміни збережено.</p>}
      <div id={id} hidden={!open}>
        {open && (
          <div className="mt-4 grid gap-3">
            {children}
            {isError && <p role="alert" className="text-sm text-rose-700" data-testid="error-message">{errorMessage || "Не вдалося зберегти зміни. Спробуйте ще раз."}</p>}
            <Button className="account-primary sm:justify-self-start" type="submit" disabled={saving} isLoading={saving} data-testid="save-button">
              Зберегти
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
