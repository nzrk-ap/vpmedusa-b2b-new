import { Badge } from "@medusajs/ui"

const PaymentTest = ({ className }: { className?: string }) => {
  return (
    <Badge color="orange" className={className}>
      Тестовий спосіб оплати
    </Badge>
  )
}

export default PaymentTest
