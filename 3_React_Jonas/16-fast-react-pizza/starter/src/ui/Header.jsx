import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

export default function Header() {

    const userName = useSelector(state => state.user.username)

    return (
        <>
            <Link to="/" className="text-2xl font-bold text-gray-800 uppercase">
                Food Delivery
            </Link>
            <p className='text-gray-600 mt-2'>
                <Link to="/menu" className="text-gray-600 hover:text-gray-800">
                    Menu
                </Link>
                <span className="mx-2">|</span>
                <Link to="/cart" className="text-gray-600 hover:text-gray-800">
                    Cart
                </Link>
                <span className="mx-2">|</span>
                <Link to="/order/new" className="text-gray-600 hover:text-gray-800">
                    Create Order
                </Link>
                <span className="mx-2">|</span>
                {userName ? (
                    <span className="text-gray-600">
                        Welcome, <span className="font-semibold">{userName}</span>
                    </span>
                ) : (
                    <Link to="/login" className="text-gray-600 hover:text-gray-800">
                        Login
                    </Link>
                )}
            </p>
        </>
    )
}
