import { cache } from "react"
import type { HttpTypes } from "@medusajs/types"
import { listCategories } from "./categories"
import { getStrapiCategories, type StrapiCategory } from "./strapi"

export type CatalogCategoryLink = {
  key: string
  name: string
  parentKey: string | null
  href: string
}

export function strapiCategoryLinks(categories: StrapiCategory[]): CatalogCategoryLink[] {
  return categories
    .filter(category => category.slug && (category.parent || category.slug !== "asfora"))
    .map(category => ({
      key: category.slug,
      name: category.name,
      parentKey: category.parent?.slug ?? null,
      href: `/catalog/${category.slug}`,
    }))
}

export function medusaCategoryLinks(categories: HttpTypes.StoreProductCategory[]): CatalogCategoryLink[] {
  return categories.filter(category => category.handle).map(category => ({
    key: category.id,
    name: category.name,
    parentKey: category.parent_category_id ?? null,
    href: `/categories/${category.handle}`,
  }))
}

export const getCatalogNavigation = cache(async () => {
  const strapiCategories = await getStrapiCategories()
  const links = strapiCategoryLinks(strapiCategories)
  if (links.some(link => link.parentKey === null)) {
    return { strapiCategories, links }
  }

  const categories = await listCategories({ fields: "id,name,handle,parent_category_id" }).catch(() => [])
  return { strapiCategories, links: medusaCategoryLinks(categories) }
})
