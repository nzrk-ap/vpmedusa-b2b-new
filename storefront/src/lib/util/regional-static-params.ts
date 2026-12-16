import { listRegions } from "@lib/data/regions"

export async function listRegionalStaticParams(
  resource: "categories" | "collections",
  items: Promise<{ handle: string }[]>
) {
  const data = await Promise.all([listRegions(), items]).catch((error: unknown) => {
    console.warn(
      `Skipping prerendering for ${resource}: could not fetch Medusa data.`,
      error instanceof Error ? error.message : error
    )
    return null
  })

  if (!data) return []

  const [regions, entries] = data
  const params: { countryCode: string; handle: string }[] = []
  for (const region of regions) {
    for (const country of region.countries ?? []) {
      if (!country.iso_2) continue
      for (const { handle } of entries) {
        params.push({ countryCode: country.iso_2, handle })
      }
    }
  }
  return params
}
