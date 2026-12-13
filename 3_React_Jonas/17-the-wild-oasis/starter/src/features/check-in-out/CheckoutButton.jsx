import Button from "../../ui/Button";
import { useCheckout } from "./useCheckout";

function CheckoutButton() {

    const {mutate: checkout, isLoading} = useCheckout();

    let handleCheckout = () => {
        if (isLoading) return;
        checkout();
    }


    return (
        <Button variation="primary" size="small" onClick={handleCheckout}>
            Check out
        </Button>
    );
}

export default CheckoutButton;
