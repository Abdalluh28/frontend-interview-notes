export default function Stats({ items }) {

    if (items.length === 0) {
        return <footer className="stats">No items in the list</footer>;
    }

    const numItems = items.length || 0;
    const packedItems = items.filter(item => item.packed).length || 0;
    const percentage = Number(Math.round((packedItems / numItems) * 100))

    return (
        <footer className="stats">
            <em>
                {percentage === 100 ? "You got everything! Ready to go ✈️" :
                    `You have ${numItems} items on your list, and you already packed ${packedItems} (${percentage}%)`
                }
            </em>
        </footer>
    );
}