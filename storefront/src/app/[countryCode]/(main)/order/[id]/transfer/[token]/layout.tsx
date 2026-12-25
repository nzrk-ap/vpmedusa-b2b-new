import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Передача замовлення",
  robots: { index: false },
  referrer: "no-referrer",
}

export default function TransferLayout({ children }: { children: React.ReactNode }) {
  return children
}
