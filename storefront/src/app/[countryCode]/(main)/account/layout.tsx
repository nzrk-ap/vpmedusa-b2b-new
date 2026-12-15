import { Metadata } from "next"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default async function PageLayout(props: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main className="relative bg-[#fff]">
        {props.children}
      </main>
      <Footer />
    </>
  )
}