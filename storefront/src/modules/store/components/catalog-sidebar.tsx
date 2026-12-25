"use client"

import { useId, useState, type ReactNode } from "react"

export default function CatalogSidebar({ label, children, variant }: {
  label: string
  children: ReactNode
  variant?: "navigation"
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const isNavigation = variant === "navigation"

  return (
    <aside aria-label={label} className={`min-w-0 rounded-md border border-gray-200 ${isNavigation ? "md:rounded-none md:border-0" : ""}`}>
      {isNavigation && <h2 className="mb-4 hidden text-base font-bold uppercase text-[#222529] md:block">{label}</h2>}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between rounded px-3 text-left font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0155b5] md:hidden"
      >
        {label} <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div id={id} className={`${open ? "border-t border-gray-200 md:border-t-0" : "hidden md:block"} ${isNavigation ? "" : "p-3"}`}>
        {children}
      </div>
    </aside>
  )
}
