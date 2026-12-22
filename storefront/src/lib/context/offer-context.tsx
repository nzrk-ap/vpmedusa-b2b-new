"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react"

export type OfferItem = {
  id: string
  sku: string
  title: string
  price: number
  currency: string
  qty: number
}

type OfferContextValue = {
  items: Record<string, OfferItem>
  count: number
  totals: ReadonlyMap<string, number>
  isSelected: (sku: string) => boolean
  getQty: (sku: string) => number
  toggle: (item: Omit<OfferItem, "qty">, checked: boolean) => void
  setQty: (sku: string, qty: number) => void
  remove: (sku: string) => void
  clear: () => void
}

const OfferContext = createContext<OfferContextValue | null>(null)
const STORAGE_KEY = "vpstore_offer_items_v1"
const EMPTY_ITEMS = "{}"
const offerListeners = new Set<() => void>()
let memoryItems: Record<string, OfferItem> = {}

const getItemsSnapshot = () => {
  if (typeof window === "undefined") return EMPTY_ITEMS

  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY_ITEMS
  } catch {
    return JSON.stringify(memoryItems)
  }
}

const getServerItemsSnapshot = () => EMPTY_ITEMS

const subscribeToItems = (listener: () => void) => {
  offerListeners.add(listener)
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener()
  }

  window.addEventListener("storage", handleStorage)
  return () => {
    offerListeners.delete(listener)
    window.removeEventListener("storage", handleStorage)
  }
}

const readItems = (snapshot: string): Record<string, OfferItem> => {
  try {
    const parsed: unknown = JSON.parse(snapshot)
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, OfferItem>)
      : {}
  } catch {
    return {}
  }
}

const writeItems = (items: Record<string, OfferItem>) => {
  memoryItems = items
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Keep the offer available in memory when browser storage is unavailable.
  }
  offerListeners.forEach((listener) => listener())
}

export function OfferProvider({ children }: { children: React.ReactNode }) {
  const itemsSnapshot = useSyncExternalStore(
    subscribeToItems,
    getItemsSnapshot,
    getServerItemsSnapshot
  )
  const items = useMemo(() => readItems(itemsSnapshot), [itemsSnapshot])

  const toggle = useCallback((item: Omit<OfferItem, "qty">, checked: boolean) => {
    const next = { ...readItems(getItemsSnapshot()) }
    if (checked) {
      next[item.sku] = { ...item, qty: next[item.sku]?.qty || 1 }
    } else {
      delete next[item.sku]
    }
    writeItems(next)
  }, [])

  const setQty = useCallback((sku: string, qty: number) => {
    if (!Number.isSafeInteger(qty) || qty < 1) return
    const currentItems = readItems(getItemsSnapshot())
    if (!currentItems[sku]) return

    writeItems({
      ...currentItems,
      [sku]: { ...currentItems[sku], qty },
    })
  }, [])

  const remove = useCallback((sku: string) => {
    const next = { ...readItems(getItemsSnapshot()) }
    delete next[sku]
    writeItems(next)
  }, [])

  const clear = useCallback(() => writeItems({}), [])

  const isSelected = useCallback((sku: string) => Boolean(items[sku]), [items])
  const getQty = useCallback((sku: string) => items[sku]?.qty || 1, [items])

  const { count, totals } = useMemo(() => {
    const itemsList = Object.values(items)
    const totals = new Map<string, number>()
    for (const { currency, price, qty } of itemsList) {
      const code = currency.toLowerCase()
      totals.set(code, (totals.get(code) ?? 0) + price * qty)
    }
    return { count: itemsList.length, totals }
  }, [items])

  const value: OfferContextValue = {
    items,
    count,
    totals,
    isSelected,
    getQty,
    toggle,
    setQty,
    remove,
    clear,
  }

  return <OfferContext.Provider value={value}>{children}</OfferContext.Provider>
}

export function useOffer() {
  const ctx = useContext(OfferContext)
  if (!ctx) {
    throw new Error("useOffer має використовуватись всередині <OfferProvider>")
  }
  return ctx
}
