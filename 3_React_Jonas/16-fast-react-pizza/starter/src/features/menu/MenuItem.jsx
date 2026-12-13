import PropTypes from 'prop-types';
import Button from '../../ui/Button';
import { formatCurrency } from '../../utils/helpers';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, getCart, minusItem, plusItem, removeFromCart } from '../cart/CartSlice';

function MenuItem({ pizza }) {
  const { id, name, unitPrice, ingredients, soldOut, imageUrl } = pizza;
  const dispatch = useDispatch();
  const cart = useSelector(getCart);

  const handleAddToCart = () => {
    const item = {
      pizzaId: id,
      name,
      unitPrice,
      imageUrl,
      quantity: 1
    }
    dispatch(addToCart(item));
  }

  const handleRemoveFromCart = (id) => {
    dispatch(removeFromCart(id));
  }

  const handleEditQuantity = (id, operator) => {
    if (operator === '+') {
      dispatch(plusItem(id));
    } else if (operator === '-') {
      dispatch(minusItem(id));
    }
  }

  return (
    <li className="flex gap-4 py-2">
      <img
        src={imageUrl}
        alt={name}
        className={`h-24 ${soldOut ? 'opacity-70 grayscale' : ''}`}
      />
      <div className="flex grow flex-col pt-0.5">
        <p className="font-medium">{name}</p>
        <p className="text-sm capitalize italic text-stone-500">
          {ingredients.join(', ')}
        </p>
        <div className="mt-auto flex items-center justify-between">
          {!soldOut ? (
            <p className="text-sm">{formatCurrency(unitPrice)}</p>
          ) : (
            <p className="text-sm font-medium uppercase text-stone-500">
              Sold out
            </p>
          )}

          {!soldOut && (
            <div className="flex items-center gap-3">
              {cart.find(item => item.pizzaId === id) ? (
                <>
                  <Button type="small" onClick={() => handleEditQuantity(id, '+')}>+</Button>
                  <span className="text-sm font-medium">{cart.find(item => item.pizzaId === id).quantity}</span>
                  <Button type="small" onClick={() => handleEditQuantity(id, '-')}>-</Button>
                  <Button type="small" onClick={() => handleRemoveFromCart(id)}>Remove</Button>
                </>
              ) : (
                <Button type="small" onClick={handleAddToCart}>Add to cart</Button>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

MenuItem.propTypes = {
  pizza: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    unitPrice: PropTypes.number.isRequired,
    ingredients: PropTypes.arrayOf(PropTypes.string).isRequired,
    soldOut: PropTypes.bool.isRequired,
    imageUrl: PropTypes.string.isRequired,
  }).isRequired,
};

export default MenuItem;
