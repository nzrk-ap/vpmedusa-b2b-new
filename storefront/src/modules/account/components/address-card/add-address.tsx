"use client"

import { HttpTypes } from "@medusajs/types"
import { Plus } from "@medusajs/icons"
import { useState } from "react"
import AddressForm from "./address-form"

export default function AddAddress({ region, addresses }: {
  region: HttpTypes.StoreRegion
  addresses: HttpTypes.StoreCustomerAddress[]
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="account-panel flex min-h-24 items-center justify-between gap-3 border-dashed text-left font-semibold text-[#0155b5] hover:bg-blue-50" onClick={() => setOpen(true)} data-testid="add-address-button">
        Додати адресу
        <Plus aria-hidden="true" />
      </button>
      {open && <AddressForm region={region} firstAddress={!addresses.length} close={() => setOpen(false)} />}
    </>
  )
}
