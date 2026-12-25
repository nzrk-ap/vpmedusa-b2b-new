import "server-only"
import { MeiliSearch } from "meilisearch"

type ProductHit = {
  id: string
  title: string
  handle?: string
  description?: string
}

export async function searchProducts(query: string): Promise<ProductHit[] | null> {
  const host = process.env.MEILISEARCH_HOST
  const apiKey = process.env.MEILISEARCH_SEARCH_KEY

  if (!host || !apiKey) return null

  try {
    const client = new MeiliSearch({ host, apiKey, timeout: 5000 })
    const { hits } = await client.index<ProductHit>("products").search(query, {
      attributesToRetrieve: ["id", "title", "handle", "description"],
    })
    return hits
  } catch {
    return null
  }
}
