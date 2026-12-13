import { useLoaderData } from 'react-router-dom';
import { getMenu } from '../../services/apiRestaurant';
import MenuItem from './MenuItem';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getCart } from '../cart/CartSlice';

function Menu() {
  const menu = useLoaderData();

  const cart = useSelector(getCart);

  useEffect(() => {
    if (cart.length > 0) {
      console.log('Cart updated:', cart);
    }
  }, [cart]);

  return (
    <ul className="divide-y divide-stone-200 px-2">
      {menu.map((pizza) => (
        <MenuItem pizza={pizza} key={pizza.id} />
      ))}
    </ul>
  );
}

// eslint-disable-next-line
export async function loader() {
  const menu = await getMenu();
  return menu;
}

export default Menu;
