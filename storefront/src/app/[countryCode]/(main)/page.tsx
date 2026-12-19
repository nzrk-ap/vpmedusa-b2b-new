import { Metadata } from "next"
import Hero from "@modules/home/components/hero"
import FeaturedProducts from "@modules/home/components/featured-products"
import { getRegion } from "@lib/data/regions"
import { listCollections } from "@lib/data/collections"
import { getStrapiCategories } from "@lib/data/strapi"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "ЕлектроПро | Головна",
  description: "Найкращі електротовари Schneider Electric та інших брендів.",
}

export default async function HomePage(props: { params: Promise<{ countryCode: string }> }) {
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)

  if (!region) notFound()

  const [{ collections }, categories] = await Promise.all([
    listCollections({ fields: "*products" }),
    getStrapiCategories(),
  ])

  return (
    <div className="content-container py-6 md:py-8">
      <Hero categories={categories} />
      <FeaturedProducts region={region} collections={collections} />
    </div>
  )
}
