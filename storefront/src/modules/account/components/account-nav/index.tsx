"use client"

import { signout } from "@lib/data/customer"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useParams, usePathname } from "next/navigation"
import { useState, useTransition } from "react"

const links = [
  { href: "/account", label: "Огляд", testId: "overview-link" },
  { href: "/account/profile", label: "Профіль", testId: "profile-link" },
  { href: "/account/addresses", label: "Адреси", testId: "addresses-link" },
  { href: "/account/orders", label: "Замовлення", testId: "orders-link" },
]

export default function AccountNav() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState(false)

  return (
    <nav className="account-nav account-panel" aria-label="Навігація кабінету" data-testid="account-nav">
      <ul className="flex flex-wrap gap-1 lg:flex-col">
        {links.map(({ href, label, testId }) => {
          const path = `/${countryCode}${href}`
          const active = pathname === path || (href !== "/account" && pathname.startsWith(path + "/"))
          return (
            <li key={href}>
              <LocalizedClientLink href={href} className="account-nav-link" aria-current={active ? "page" : undefined} data-testid={testId}>
                {label}
              </LocalizedClientLink>
            </li>
          )
        })}
        <li>
          <button
            type="button"
            className="account-nav-link"
            data-testid="logout-button"
            disabled={pending}
            onClick={() => startTransition(async () => {
              setError(false)
              try {
                await signout(countryCode)
              } catch {
                setError(true)
              }
            })}
          >
            {pending ? "Вихід…" : "Вийти"}
          </button>
        </li>
      </ul>
      {error && <p role="alert" className="mt-2 text-sm text-rose-700">Не вдалося вийти. Спробуйте ще раз.</p>}
    </nav>
  )
}
