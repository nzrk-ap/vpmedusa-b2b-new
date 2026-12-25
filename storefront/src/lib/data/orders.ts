"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getAuthHeaders } from "./cookies"

export async function retrieveOrder(id: string, includeCustomer = false) {
  const headers = await getAuthHeaders()
  const fields = "*payment_collections.payments,*items,*items.metadata,*items.variant,*items.product"
  const { order } = await sdk.client.fetch<HttpTypes.StoreOrderResponse>(
    `/store/orders/${encodeURIComponent(id)}`,
    {
      method: "GET",
      query: {
        fields: includeCustomer ? `${fields},+customer_id` : fields,
      },
      headers,
      cache: "no-store",
    }
  )
  return order
}

export async function listOrders(limit = 10, offset = 0, filters?: { id?: string }) {
  const headers = await getAuthHeaders()
  const { orders } = await sdk.client.fetch<HttpTypes.StoreOrderListResponse>("/store/orders", {
    method: "GET",
    query: {
      limit,
      offset,
      order: "-created_at",
      fields: "*items,+items.metadata,*items.variant,*items.product",
      ...filters,
    },
    headers,
    cache: "no-store",
  })
  return orders
}

type TransferResult = { success: boolean; error: string | null }

export async function createTransferRequest(
  _state: TransferResult,
  formData: FormData
): Promise<TransferResult> {
  const value = formData.get("order_id")
  const id = typeof value === "string" ? value.trim() : ""
  if (!id) {
    return { success: false, error: "Введіть ідентифікатор замовлення." }
  }

  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) {
    return { success: false, error: "Увійдіть до кабінету, щоб надіслати запит." }
  }

  try {
    await sdk.store.order.requestTransfer(encodeURIComponent(id), {}, { fields: "id" }, headers)
    return { success: true, error: null }
  } catch {
    return { success: false, error: "Не вдалося надіслати запит. Перевірте ідентифікатор замовлення й спробуйте ще раз." }
  }
}

export async function resolveTransferRequest(
  id: string,
  token: string,
  decision: "accept" | "decline"
): Promise<TransferResult> {
  if (!id || !token || (decision !== "accept" && decision !== "decline")) {
    return { success: false, error: "Посилання на передачу замовлення недійсне." }
  }

  const headers = await getAuthHeaders()
  const pathId = encodeURIComponent(id)

  try {
    if (decision === "accept") {
      await sdk.store.order.acceptTransfer(pathId, { token }, { fields: "id" }, headers)
    } else {
      await sdk.store.order.declineTransfer(pathId, { token }, { fields: "id" }, headers)
    }
    return { success: true, error: null }
  } catch (error) {
    const status = (error as { status?: number } | null)?.status
    return {
      success: false,
      error: typeof status === "number" && status >= 400 && status < 500
        ? "Запит недійсний, прострочений або вже опрацьований."
        : "Не вдалося опрацювати запит. Спробуйте ще раз.",
    }
  }
}
