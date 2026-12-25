import type { ReactNode } from "react"

export default function CatalogLayout({ title, breadcrumb, sidebar, toolbar, children }: {
  title: string
  breadcrumb?: ReactNode
  sidebar?: ReactNode
  toolbar: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-labelledby="catalog-title" className="porto-container py-6 md:py-8">
      {breadcrumb}
      <h1 id="catalog-title" className="mb-4 break-words text-xl font-bold text-gray-900 md:text-2xl">{title}</h1>
      <div className={sidebar ? "grid items-start gap-4 md:grid-cols-[minmax(12rem,min(28%,20rem))_minmax(0,1fr)] md:gap-8" : "min-w-0"}>
        {sidebar}
        <div className="min-w-0">
          {toolbar}
          {children}
        </div>
      </div>
    </section>
  )
}
