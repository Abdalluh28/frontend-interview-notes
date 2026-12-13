import { useState } from "react";

export function Form({ onAddItems, items }) {

    const [desc, setDesc] = useState("");
    const [quantity, setQuantity] = useState(1);

    let handleSubmit = (e) => {
        e.preventDefault();

        let newItem = {
            id: items.length + 1,
            desc,
            quantity,
            packed: false
        };

        onAddItems(newItem);

    };

    return (
        <form className="add-form" onSubmit={handleSubmit}>
            <h3>What do you need for your 😍 trip?</h3>
            <select value={quantity} onChange={(e) => setQuantity(e.target.value)}>
                {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                    <option key={num} value={num}>{num}</option>
                ))}
            </select>
            <input
                type="text"
                placeholder="Item..."
                value={desc}
                onChange={(e) => { setDesc(e.target.value); }} />
            <button>Add</button>
        </form>
    );
}
