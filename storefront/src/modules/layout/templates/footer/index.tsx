import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default async function Footer() {
  const [categories, { collections }] = await Promise.all([listCategories(), listCollections()])
  const roots = categories.filter(category => !category.parent_category).slice(0, 6)

  return (
    <footer className="bg-[#222529] text-white print:hidden">
      <div className="content-container grid grid-cols-1 gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <LocalizedClientLink href="/" className="self-start text-2xl font-bold tracking-tight">
          ЕлектроПро
        </LocalizedClientLink>
        <div>
          <h2 className="mb-3 font-semibold">Каталог</h2>
          <ul className="space-y-2 break-words text-sm text-gray-200 [&_a:hover]:underline" data-testid="footer-categories">
            <li><LocalizedClientLink href="/catalog">Усі товари</LocalizedClientLink></li>
            {roots.map(category => (
              <li key={category.id}>
                <LocalizedClientLink href={`/categories/${category.handle}`} data-testid="category-link">
                  {category.name}
                </LocalizedClientLink>
                {!!category.category_children?.length && (
                  <ul className="mt-1 space-y-1 pl-3">
                    {category.category_children.map(child => (
                      <li key={child.id}>
                        <LocalizedClientLink href={`/categories/${child.handle}`} data-testid="category-link">
                          {child.name}
                        </LocalizedClientLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
        {!!collections.length && (
          <div>
            <h2 className="mb-3 font-semibold">Колекції</h2>
            <ul className="space-y-2 break-words text-sm text-gray-200 [&_a:hover]:underline">
              {collections.slice(0, 6).map(collection => (
                <li key={collection.id}>
                  <LocalizedClientLink href={`/collections/${collection.handle}`}>{collection.title}</LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h2 className="mb-3 font-semibold">Покупцеві</h2>
          <ul className="space-y-2 text-sm text-gray-200 [&_a:hover]:underline">
            <li><LocalizedClientLink href="/account">Особистий кабінет</LocalizedClientLink></li>
            <li><LocalizedClientLink href="/cart">Кошик</LocalizedClientLink></li>
            <li><LocalizedClientLink href="/offer">Комерційна пропозиція</LocalizedClientLink></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
