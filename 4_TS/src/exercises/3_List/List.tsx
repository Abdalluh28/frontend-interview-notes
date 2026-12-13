type Props<T> = {
    items: T[];
    renderItem: (item: T) => React.ReactNode;
    keyExtractor: (item: T) => string | number;
};

const List = <T,>(props: Props<T>) => {
    return (
        <ul>
            {props.items.map((item) => (
                <li key={props.keyExtractor(item)}>{props.renderItem(item)}</li>
            ))}
        </ul>
    );
};

export default List;
