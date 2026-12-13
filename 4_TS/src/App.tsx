import Counter from "./components/Counter";
import List from "./components/List";
import Products from "./components/Products";
import Toast from "./components/Toast";
import User from "./components/User";

const App = () => {
    const products = [
        {
            id: 1,
            title: "Product 1",
            price: 10,
        },
        {
            id: 2,
            title: "Product 2",
            price: 20,
        },
    ];

    return (
        <>
            <Products products={products} />
            <User />
            <Counter />
            <List
                items={["a", "b", "c"]}
                onClick={(value) => console.log(value)}
            />
            <Toast dir="center" />
        </>
    );
};

export default App;
