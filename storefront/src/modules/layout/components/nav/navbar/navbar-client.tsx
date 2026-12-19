"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import SearchSwitcher from "./search-switcher"
import { StrapiCategory } from "@lib/data/strapi"

type Props = {
  categories: StrapiCategory[]
  children: React.ReactNode // CartButton передається як Server Component зовні
}

export default function NavbarClient({ categories, children }: Props) {
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "ua"
  const [menuOpen, setMenuOpen] = useState(false)

  // Дерево для dropdown: тільки root → children (ігноруємо "Asfora" — це серія, не категорія)
  const roots = categories.filter((c) => !c.parent && c.slug !== "asfora")
  const childrenBySlug: Record<string, StrapiCategory[]> = {}
  for (const c of categories) {
    if (c.parent?.slug) {
      if (!childrenBySlug[c.parent.slug]) childrenBySlug[c.parent.slug] = []
      childrenBySlug[c.parent.slug].push(c)
    }
  }

  return (
    <nav className="storefront-navbar sticky top-0 z-[100] w-full bg-[#0155b5] shadow-md border-b border-[#014a9c]">
      <div className="porto-container flex items-stretch justify-between h-[55px] p-0">

        {/* ЛІВА: Каталог + мегаменю */}
        <div className="flex items-stretch">
          <div
            className="relative"
            onMouseEnter={() => setMenuOpen(true)}
            onMouseLeave={() => setMenuOpen(false)}
          >
            <Link
              href={`/${countryCode}/catalog`}
              className="bg-[#014a9c] hover:bg-[#003e83] transition-colors flex items-center px-6 min-w-[240px] h-[55px] no-underline"
            >
              <div className="flex items-center gap-3 w-full">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
                  className="shrink-0 text-white">
                  <path d="M3 6H21M3 12H21M3 18H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-[14px] font-bold uppercase tracking-tight text-white leading-none">
                  Каталог товарів
                </span>
              </div>
            </Link>

            {/* МЕГАМЕНЮ */}
            {menuOpen && (
              <div className="storefront-navbar-menu absolute top-full left-0 z-50 bg-white shadow-2xl border border-gray-200 rounded-b-lg min-w-[600px] p-6">
                <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                  {roots.map((root) => {
                    const kids = childrenBySlug[root.slug] || []
                    return (
                      <div key={root.slug} className="mb-4">
                        <Link
                          href={`/${countryCode}/catalog/${root.slug}`}
                          className="block text-[13px] font-bold text-gray-900 uppercase tracking-wide hover:text-[#0155b5] mb-1"
                          onClick={() => setMenuOpen(false)}
                        >
                          {root.name}
                        </Link>
                        {kids.map((child) => (
                          <Link
                            key={child.slug}
                            href={`/${countryCode}/catalog/${child.slug}`}
                            className="block text-[12px] text-gray-600 hover:text-[#0155b5] py-0.5 pl-2"
                            onClick={() => setMenuOpen(false)}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* НАВІГАЦІЯ */}
          <div className="hidden lg:flex items-center gap-8 ml-8">
            <Link href={`/${countryCode}`}
              className="text-white text-[13px] font-bold uppercase tracking-wider hover:text-[#f9d759] transition-colors">
              Головна
            </Link>
            <Link href={`/${countryCode}/sale`}
              className="text-white text-[13px] font-bold uppercase tracking-wider hover:text-[#f9d759] transition-colors">
              Акції
            </Link>
            <Link href={`/${countryCode}/about`}
              className="text-white text-[13px] font-bold uppercase tracking-wider hover:text-[#f9d759] transition-colors">
              Про нас
            </Link>
          </div>
        </div>

        {/* ПРАВА: Search + CartButton (server component через children) */}
        <div className="flex items-center gap-4 pr-4 text-white">
          <SearchSwitcher />
          {children}
        </div>
      </div>
    </nav>
  )
}
