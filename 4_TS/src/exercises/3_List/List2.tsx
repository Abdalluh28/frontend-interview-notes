// bonus question
type KeysMatching<T, ValueType> = {
    [K in keyof T]: T[K] extends ValueType ? K : never;
}[keyof T];

type Props<T> = {
    items: T[];
    renderItem: (item: T) => React.ReactNode;
    keyFiled: KeysMatching<T, string | number>;
};

const List = <T,>(props: Props<T>) => {
    return (
        <ul>
            {props.items.map((item) => (
                <li key={item[props.keyFiled] as string | number}>
                    {props.renderItem(item)}
                </li>
            ))}
        </ul>
    );
};

export default List;
