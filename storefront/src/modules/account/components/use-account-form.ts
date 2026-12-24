"use client"

import { FormEvent, useRef, useState, useTransition } from "react"

type SaveResult = { success: boolean; error?: string | null }

export function useAccountForm(save: (fields: FormData) => Promise<SaveResult>) {
  const [result, setResult] = useState<SaveResult>()
  const [pending, startTransition] = useTransition()
  const saving = useRef(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current) return

    saving.current = true
    const fields = new FormData(event.currentTarget)
    setResult(undefined)
    startTransition(async () => {
      try {
        setResult(await save(fields))
      } catch {
        setResult({ success: false, error: "Не вдалося зберегти зміни. Спробуйте ще раз." })
      } finally {
        saving.current = false
      }
    })
  }

  return { submit, result, pending, clear: () => setResult(undefined) }
}
