import { Metadata } from "next"
// Імпортуємо наш новий шаблон прямо
import BaseProductsTemplate from "@modules/store/templates/base-products-template"
import CatalogBreadcrumb from "@modules/categories/components/catalog-breadcrumb"
import { getStrapiCategories } from "@lib/data/strapi"

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = {
  title: "Каталог | Магазин",
  description: "Огляд усіх товарів нашого каталогу.",
}

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{
    sortBy?: any // Ставимо any, щоб TS не заважав жити
    page?: string
  }>
}

export default async function CatalogPage(props: Props) {
  const { countryCode } = await props.params
  const searchParams = await props.searchParams // Витягуємо всі параметри

  // Кореневі категорії Strapi — для дропдауна "Каталог" у хлібних крихтах
  const allCategories = await getStrapiCategories()

  return (
    <>
      <div className="porto-container pt-8">
        <CatalogBreadcrumb allCategories={allCategories} />
      </div>
      <BaseProductsTemplate
        sortBy={searchParams.sortBy}
        page={searchParams.page}
        countryCode={countryCode}
        // Передаємо інші параметри, якщо вони потрібні шаблону
        viewMode={(searchParams as any).view || "grid"}
        limit={(searchParams as any).limit || "12"}
      />
    </>
  )
}
