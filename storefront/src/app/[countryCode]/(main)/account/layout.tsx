export default function AccountLayout({
  children,
  dashboard,
  login,
}: {
  children: React.ReactNode
  dashboard: React.ReactNode
  login: React.ReactNode
}) {
  return <section className="relative bg-white">{children}{dashboard}{login}</section>
}
