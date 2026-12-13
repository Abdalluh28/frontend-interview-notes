import { Outlet, useNavigation } from "react-router-dom"
import Header from "./Header"
import Loader from "./Loader";
import SearchOrder from "../features/order/SearchOrder";

function AppLayout() {

    const navigation = useNavigation();
    const isLoading = navigation.state === "loading";


    return (
        <div className="layout">
            {isLoading && <Loader />}
            <div className="bg-gray-100 p-4 flex items-center justify-between tracking-widest">
                <Header />
                <SearchOrder />
            </div>
            <main className="container mx-auto p-4">
                {/* The main content will be rendered here */}
                <Outlet />
            </main>
            <footer className="text-center p-4 bg-gray-200">
                <p className="text-gray-600">
                    &copy; {new Date().getFullYear()} Food Delivery App
                </p>
            </footer>
        </div>
    )
}

export default AppLayout
