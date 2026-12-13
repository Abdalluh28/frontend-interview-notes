import { useState } from "react"
import { useNavigate } from "react-router-dom";

function SearchOrder() {

    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!query) return;
        navigate(`/order/${query}`);
        setQuery(""); // Clear the input after submission
    }


    return (
        <form className="flex items-center justify-between gap-4" onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Search by Order ID"
                className="border border-gray-300 rounded-lg px-4 py-2 w-full"
                name="orderId"
                value={query}
                onChange={e => setQuery(e.target.value)}
            />
            <button
                type="submit"
                className="bg-blue-500 text-white rounded-lg px-4 py-2 hover:bg-blue-600 transition-colors"
            >
                Search
            </button>
        </form>

    )
}

export default SearchOrder
