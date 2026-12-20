import SortSelect from "@modules/categories/components/sort-select"
import ViewModeControl from "@modules/categories/components/view-mode-control"
import PageSizeSelect from "@modules/categories/components/page-size-select"

export default function ProductToolbar({
    sortBy,
    limit,
    currentView,
    count,
}: {
    sortBy: string
    limit: number
    currentView: "grid" | "list" | "price"
    count?: number
}) {
    return (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-ui-border-base pb-3">
            <div className="flex flex-wrap items-center gap-3">
                <ViewModeControl currentView={currentView} />
                {count !== undefined && (
                    <span className="text-sm text-gray-600" data-testid="category-product-count">
                        {count} {count === 1 ? "товар" : "товарів"}
                    </span>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <SortSelect sortBy={sortBy} />
                <PageSizeSelect limit={limit} />
            </div>
        </div>
    )
}
