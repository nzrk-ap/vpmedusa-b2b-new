"use client"

import { addCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import Modal from "@modules/common/components/modal"
import { useAccountForm } from "../use-account-form"
import AddressFields from "./address-fields"

export default function AddressForm({
  region,
  address,
  firstAddress,
  close,
}: {
  region: HttpTypes.StoreRegion
  address?: HttpTypes.StoreCustomerAddress
  firstAddress?: boolean
  close: () => void
}) {
  const { submit, result, pending } = useAccountForm(async (fields) => {
    const saved = address
      ? await updateCustomerAddress({ addressId: address.id }, fields)
      : await addCustomerAddress({ isDefaultShipping: firstAddress }, fields)
    if (saved.success) close()
    return saved.success ? { success: true } : {
      success: false,
      error: "Не вдалося зберегти адресу. Перевірте дані й спробуйте ще раз.",
    }
  })

  return (
    <Modal isOpen close={pending ? () => {} : close} className="account-dialog" data-testid={address ? "edit-address-modal" : "add-address-modal"}>
      <Modal.Title closeLabel="Закрити">{address ? "Змінити адресу" : "Додати адресу"}</Modal.Title>
      <form className="mt-4 grid min-w-0 gap-4" onSubmit={submit}>
        <AddressFields countries={region.countries} address={address} />
        <ErrorMessage error={result?.error} data-testid="address-error" />
        <Modal.Footer>
          <button type="button" className="account-secondary" onClick={close} disabled={pending} data-testid="cancel-button">Скасувати</button>
          <Button type="submit" className="account-primary w-auto" disabled={pending} isLoading={pending} data-testid="save-button">Зберегти</Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
