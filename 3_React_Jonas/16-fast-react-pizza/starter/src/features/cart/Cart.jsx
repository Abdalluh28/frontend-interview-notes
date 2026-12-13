import CartItem from './CartItem';
import Button from '../../ui/Button';
import { useDispatch, useSelector } from 'react-redux';
import LinkButton from '../../ui/LinkButton';
import { clearCart } from './CartSlice';
import EmptyCart from './EmptyCart';



function Cart() {

  const cart = useSelector(state => state.cart.cart);
  const dispatch = useDispatch();

  const handleClearCart = () => {
    dispatch(clearCart());
  }

  if (cart.length === 0) return (
    <EmptyCart />
  )

  return (
    <div className="px-4 py-3">
      <LinkButton to="/menu">&larr; Back to menu</LinkButton>

      <h2 className="mt-7 text-xl font-semibold">Your cart, %NAME%</h2>

      <ul className="mt-3 divide-y divide-stone-200 border-b">
        {cart.map((item) => (
          <CartItem item={item} key={item.key} />
        ))}
      </ul>

      <div className="mt-6 space-x-2">
        <Button to="/order/new" type="primary">
          Order pizzas
        </Button>

        <Button type="secondary" onClick={handleClearCart}>Clear cart</Button>
      </div>
    </div>
  );
}

export default Cart;
