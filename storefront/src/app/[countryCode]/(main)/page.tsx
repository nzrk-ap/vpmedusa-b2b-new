import { Metadata } from "next"
import Hero from "@modules/home/components/hero"
import FeaturedProducts from "@modules/home/components/featured-products"
import { getRegion } from "@lib/data/regions"
import { listCollections } from "@lib/data/collections"
import { getStrapiCategories } from "@lib/data/strapi"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Electrica Shop | Головна",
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
    <>
      {/* Банер + бічне меню з категоріями */}
      <Hero categories={categories} />

      {/* Рекомендовані товари */}
      <div className="porto-container py-8">
        <FeaturedProducts region={region} collections={collections} />
      </div>
    </>
  )
}
