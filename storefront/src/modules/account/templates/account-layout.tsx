import AccountNav from "../components/account-nav"

export default function AccountShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="porto-container account-layout py-6 sm:py-10" data-testid="account-page">
      <AccountNav />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
