import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCategoryByHandle, listCategories } from "@lib/data/categories"
import { listRegionalStaticParams } from "@lib/util/regional-static-params"
import CategoryTemplate from "@modules/categories/templates"
import { readListingQuery, type ListingQuery } from "@modules/store/components/listing-query"

type Props = {
  params: Promise<{ category: string[]; countryCode: string }>
  searchParams: Promise<ListingQuery>
}

export async function generateStaticParams() {
  const params = await listRegionalStaticParams("categories", listCategories({ fields: "handle" }))
  return params.map(({ countryCode, handle }) => ({
    countryCode,
    category: handle.split("/"),
  }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  // Беремо останній елемент масиву (наприклад 'elektroinstrument' з ['ua', 'elektroinstrument'])
  const handle = params.category[params.category.length - 1]

  const category = await getCategoryByHandle([handle]).catch(() => null)

  if (!category) return notFound()

  return {
    title: `${category.name} | Porto B2B`,
    description: category.description || `Купити ${category.name} в нашому магазині`,
  }
}

export default async function CategoryPage(props: Props) {
  const params = await props.params
  const searchParams = await props.searchParams

  // Фільтруємо масив, щоб виключити випадкове потрапляння 'categories' в шлях
  const cleanCategoryArray = params.category.filter(c => c !== "categories")
  const handle = cleanCategoryArray[cleanCategoryArray.length - 1]

  if (!handle) return notFound()

  const [category, allCategories] = await Promise.all([
    getCategoryByHandle([handle]).catch(() => null),
    listCategories(),
  ])

  if (!category) {
    return notFound()
  }

  return (
    <CategoryTemplate
      listing={readListingQuery(searchParams)}
      allCategories={allCategories}
      countryCode={params.countryCode}
      category={category}
    />
  )
}
