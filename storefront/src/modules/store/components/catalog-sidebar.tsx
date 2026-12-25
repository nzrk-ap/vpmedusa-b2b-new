"use client"

import { useId, useState, type ReactNode } from "react"

export default function CatalogSidebar({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const [open, setOpen] = useState(false)

  return (
    <aside aria-label={label} className="min-w-0 rounded-md border border-gray-200">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between px-3 text-left font-semibold small:hidden"
      >
        {label} <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div id={id} className={open ? "border-t border-gray-200 p-3 small:border-t-0" : "hidden p-3 small:block"}>
        {children}
      </div>
    </aside>
  )
}
