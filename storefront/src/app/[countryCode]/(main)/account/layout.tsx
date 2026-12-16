import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"

export default async function PageLayout({
  children,
  dashboard,
  login,
}: {
  children: React.ReactNode
  dashboard: React.ReactNode
  login: React.ReactNode
}) {
  return (
    <>
      <Nav />
      <main className="relative bg-[#fff]">
        {children}
        {dashboard}
        {login}
      </main>
      <Footer />
    </>
  )
}
