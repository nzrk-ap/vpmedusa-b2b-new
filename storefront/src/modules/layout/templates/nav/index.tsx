import TopBar from "../../components/nav/top-bar"
import MainHeader from "../../components/nav/main-header"
import Navbar from "../../components/nav/navbar"

export default function Nav({ countryCode }: { countryCode: string }) {
    return (
        <>
            <header className="storefront-header w-full bg-white">
                <TopBar />
                <MainHeader countryCode={countryCode} />
            </header>
            {/* Navbar тепер самостійний і має sticky top-0 */}
            <Navbar />
        </>
    )
}
