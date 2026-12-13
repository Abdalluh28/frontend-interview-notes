type Props = {
    name: string;
    obj: {
        age: number;
        active: boolean;
    };
    arr: {
        firstName: string;
        lastName: string;
    }[];
};

// export default function Hello(props: Props) {
export default function Hello({name, obj, arr}: Props) {
    return (
        <div>
            <h1>Hello {name}</h1>
            <p>Age: {obj.age}</p>
            <ul>
                {arr.map((item) => (
                    <li key={item.firstName}>
                        {item.firstName} {item.lastName}
                    </li>
                ))}
            </ul>
        </div>
    );
}
