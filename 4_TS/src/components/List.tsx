type Props<T> = {
    items: T[];
    onClick: (value: T) => void;
};

const List = <T extends string | number>({ items, onClick }: Props<T>) => {
    return (
        <ul>
            {items.map((item, index) => (
                <li key={index} onClick={() => onClick(item)}>
                    {item}
                </li>
            ))}
        </ul>
    );
};

export default List;
