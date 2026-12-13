// import { useState } from "react";

import { Form, redirect, useActionData, useNavigation } from "react-router-dom";
import { createOrder } from "../../services/apiRestaurant";
import Button from "../../ui/Button";
import store from "../../store";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, getCart } from "../cart/CartSlice";
import { fetchAddress } from "../user/userSlice";

// // https://uibakery.io/regex-library/phone-number
const isValidPhone = (str) =>
  /^\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/.test(
    str
  );


function CreateOrder() {
  // const [withPriority, setWithPriority] = useState(false);
  const cart = useSelector(getCart)


  const formErrors = useActionData();
  const disbatch = useDispatch();

  const { username, status: addressStatus, address, position } = useSelector(state => state.user);
  const isLoading = addressStatus === 'loading';
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting"


  const handleGetLocation = (e) => {
    e.preventDefault();

    disbatch(fetchAddress());
  }




  return (
    <div>
      <h2>Ready to order? Let&apos;s go!</h2>

      <Form method="POST">
        <div>
          <label>First Name</label>
          <input type="text" name="customer" defaultValue={username} required className="border border-gray-300 rounded-lg px-4 py-2 w-full" />
        </div>

        <div>
          <label>Phone number</label>
          <div>
            <input type="tel" name="phone" required className="border border-gray-300 rounded-lg px-4 py-2 w-full" />
          </div>
          {formErrors?.phone && <p> {formErrors.phone} </p>}
        </div>

        <div>
          <label>Address</label>
          <div className="relative">
            <input type="text" defaultValue={address} disabled={isLoading} name="address" required className="border border-gray-300 rounded-lg px-4 py-2 w-full" />
            <div className={`absolute top-1/2 right-2 transform -translate-y-1/2 ${address ? 'pointer-events-none opacity-0' : ''}`}>
              <Button type="small" disabled={isLoading} onClick={handleGetLocation}>Get location</Button>
            </div>
          </div>
        </div>

        <div className="flex items-center my-4">
          <input
            type="checkbox"
            name="priority"
            id="priority"
            className="mr-2 accent-yellow-500 h-4 w-4 "
          // value={withPriority}
          // onChange={(e) => setWithPriority(e.target.checked)}
          />
          <label htmlFor="priority">Want to yo give your order priority?</label>
        </div>

        <div>
          <input type="hidden" name="cart" value={JSON.stringify(cart)} />
          <input type="hidden" name="position" value={position.lat ? `${position.lat},${position.lng}` : ''} />
          <Button disabled={isSubmitting}> {isSubmitting ? "Placing order..." : "Order now"} </Button>
        </div>
      </Form>
    </div>
  );
}
// eslint-disable-next-line
export async function action({ request }) {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const order = {
    ...data,
    priority: data.priority === "on",
    cart: JSON.parse(data.cart),
  }

  // handle validation
  const errors = {};
  if (!isValidPhone(order.phone)) {
    errors.phone = "Please enter a valid phone number";
  }
  if (Object.keys(errors).length > 0) {
    return errors;
  }

  const newOrder = await createOrder(order);

  // DO NOT overuse this technique
  store.dispatch(clearCart());

  return redirect(`/order/${newOrder.id}`);
}

export default CreateOrder;
