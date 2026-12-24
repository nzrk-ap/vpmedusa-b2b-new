"use client"

import { deleteCustomerAddress } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import Modal from "@modules/common/components/modal"
import { useState, useTransition } from "react"
import AddressForm from "./address-form"

export default function EditAddress({ region, address }: {
  region: HttpTypes.StoreRegion
  address: HttpTypes.StoreCustomerAddress
}) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const cancel = () => {
    if (!pending) setConfirming(false)
  }

  function remove() {
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await deleteCustomerAddress(address.id)
        if (result.success) {
          setConfirming(false)
          return
        }
      } catch {
        // Keep the address and allow the user to retry.
      }
      setError("Не вдалося видалити адресу. Спробуйте ще раз.")
    })
  }

  return (
    <article className="account-panel flex flex-col gap-3" data-testid="address-container">
      <div className="grid gap-1">
        <h2 className="font-semibold" data-testid="address-name">{address.first_name} {address.last_name}</h2>
        {address.company && <p className="text-sm" data-testid="address-company">{address.company}</p>}
        <p className="text-sm text-ui-fg-subtle" data-testid="address-address">{[address.address_1, address.address_2].filter(Boolean).join(", ")}</p>
        <p className="text-sm text-ui-fg-subtle" data-testid="address-postal-city">{[address.postal_code, address.city].filter(Boolean).join(" ")}</p>
        <p className="text-sm text-ui-fg-subtle" data-testid="address-province-country">{[address.province, address.country_code?.toUpperCase()].filter(Boolean).join(", ")}</p>
        {address.is_default_billing && <p className="text-sm text-ui-fg-subtle">Основна платіжна адреса</p>}
        {address.is_default_shipping && <p className="text-sm text-ui-fg-subtle">Основна адреса доставки</p>}
      </div>
      <div className="mt-auto flex flex-wrap gap-2">
        <button type="button" className="account-secondary" onClick={() => setEditing(true)} data-testid="address-edit-button">Змінити</button>
        <button type="button" className="account-secondary text-rose-700" onClick={() => { setError(undefined); setConfirming(true) }} data-testid="address-delete-button">Видалити</button>
      </div>
      {editing && <AddressForm region={region} address={address} close={() => setEditing(false)} />}
      {confirming && (
        <Modal isOpen close={cancel} size="small" className="account-dialog" data-testid="delete-address-modal">
          <Modal.Title closeLabel="Закрити">Видалити адресу?</Modal.Title>
          <p className="mt-3 text-sm text-ui-fg-subtle">{address.address_1}</p>
          <ErrorMessage error={error} data-testid="address-delete-error" />
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className="account-secondary" disabled={pending} onClick={cancel} data-testid="cancel-delete-address">Скасувати</button>
            <Button type="button" variant="danger" disabled={pending} isLoading={pending} onClick={remove} data-testid="confirm-delete-address">Видалити</Button>
          </div>
        </Modal>
      )}
    </article>
  )
}
