import type { StrapiCategory } from "@lib/data/strapi"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import DesignCarousel from "@modules/home/components/design-carousel"
import SideMenu from "@modules/layout/components/side-menu"

export default function Hero({ categories }: { categories: StrapiCategory[] }) {
  const availableCategories = categories.filter(category => category.slug)
  const hasRoots = availableCategories.some(category => !category.parent && category.slug !== "asfora")
  const hasSeries = availableCategories.some(category => category.parent)

  return (
    <section aria-labelledby="home-title" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <h1 id="home-title" className="text-2xl font-bold md:text-3xl">Каталог електротоварів</h1>
        <LocalizedClientLink href="/catalog" className="rounded-md bg-[#0155b5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#014a9c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0155b5]">
          До каталогу
        </LocalizedClientLink>
      </div>
      {(hasRoots || hasSeries) && (
        <div className={hasSeries ? "flex items-start gap-6" : "hidden lg:block"}>
          {hasRoots && (
            <aside className="hidden w-64 shrink-0 lg:block">
              <SideMenu categories={availableCategories} />
            </aside>
          )}
          {hasSeries && <DesignCarousel categories={availableCategories} />}
        </div>
      )}
    </section>
  )
}
