import { getCatalogNavigation } from "@lib/data/catalog-navigation"
import NavbarClient from "./navbar-client"

export default async function Navbar() {
  const { links } = await getCatalogNavigation()
  return <NavbarClient categories={links} />
}
