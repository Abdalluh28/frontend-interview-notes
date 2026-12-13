import { useState } from "react";
import Logo from "./Logo";
import PackingList from "./PackingList";
import Stats from "./Stats";
import { Form } from "./Form";

export default function App() {

    const [items, setItems] = useState([]);

    function handleItems(item) {
        setItems((prevItems) => [...prevItems, item]);
    }

    let handlePackingItem = (id) => {
        let newItems = items.map(item => {
            if (item.id === id) {
                return { ...item, packed: !item.packed }
            }
            return item;
        });
        setItems(newItems);
    }


    let handleDeleteItem = (id) => {
        let newItems = items.filter(item => item.id !== id);

        setItems(newItems);
    }

    let handleClearList = () => {
        setItems([]);
    }

    return (
        <div className="app">
            <Logo />
            <Form onAddItems={handleItems} items={items} />
            <PackingList items={items} onToggleItem={handlePackingItem} onDeleteItem={handleDeleteItem}
                onClearList={handleClearList} />
            <Stats items={items} />
        </div>
    );
}


