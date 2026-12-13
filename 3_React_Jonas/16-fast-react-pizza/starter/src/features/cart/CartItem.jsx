import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { formatCurrency } from "../../utils/helpers";
import PropTypes from "prop-types";
import { minusItem, plusItem, removeFromCart } from "./CartSlice";

function CartItem({ item }) {
  const { pizzaId, name, quantity, unitPrice } = item;
  console.log("CartItem:", item);

  const dispatch = useDispatch();

  const handleDelete = () => {
    dispatch(removeFromCart(pizzaId));
  }


  return (
    <li className="py-3 sm:flex sm:items-center sm:justify-between">
      <p className="mb-1 sm:mb-0">
        <img src={item.imageUrl} alt={item.name} className="w-20 mr-2 rounded-lg" />
        <span className="font-semibold">{quantity}x</span> {name}
      </p>
      <p className="hidden sm:block">{formatCurrency(unitPrice * quantity)}</p>
      <div className="flex items-center justify-between sm:gap-6">
        <div className="flex items-center gap-2">
          <Button type="small" onClick={() => dispatch(plusItem(pizzaId))}>+</Button>
          <p className="font-semibold">{quantity}</p>
          <Button type="small" onClick={() => dispatch(minusItem(pizzaId))}>-</Button>
        </div>
        <Button type="small" onClick={handleDelete}>Delete</Button>
      </div>
    </li>
  );
}

CartItem.propTypes = {
  item: PropTypes.shape({
    pizzaId: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    quantity: PropTypes.number.isRequired,
    unitPrice: PropTypes.number.isRequired,
    totalPrice: PropTypes.number.isRequired,
    imageUrl: PropTypes.string.isRequired,
  }).isRequired,
};

export default CartItem;
