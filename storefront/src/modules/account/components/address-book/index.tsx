import { HttpTypes } from "@medusajs/types"
import AddAddress from "../address-card/add-address"
import EditAddress from "../address-card/edit-address-modal"

export default function AddressBook({ customer, region }: {
  customer: HttpTypes.StoreCustomer
  region: HttpTypes.StoreRegion
}) {
  const addresses = customer.addresses ?? []
  return (
    <>
      {!addresses.length && <p className="mb-3 text-sm text-ui-fg-subtle" data-testid="empty-address-book">У вас ще немає збережених адрес.</p>}
      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
        <AddAddress region={region} addresses={addresses} />
        {addresses.map((address) => <EditAddress region={region} address={address} key={address.id} />)}
      </div>
    </>
  )
}
