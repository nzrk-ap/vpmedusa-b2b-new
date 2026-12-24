import { HttpTypes } from "@medusajs/types"

export default function ProfileEmail({ customer }: { customer: HttpTypes.StoreCustomer }) {
  return (
    <section className="account-panel" data-testid="account-email-editor">
      <h2 className="mb-1 font-semibold">Електронна пошта</h2>
      <p className="text-sm text-ui-fg-subtle" data-testid="current-info">{customer.email}</p>
    </section>
  )
}
