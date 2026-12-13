import Button from "./components/v1/Button";
import Hello from "./components/v1/Hello";
import Input from "./components/v1/Input";
import Layout from "./components/v1/Layout";
import Status from "./components/v1/Status";

export default function App() {
    const obj = {
        age: 10,
        active: true,
    };
    const arr = [
        {
            firstName: "abdo",
            lastName: "ali",
        },
        {
            firstName: "ahmed",
            lastName: "ali",
        },
        {
            firstName: "mohamed",
            lastName: "ali",
        },
    ];
    return (
        <>
            <Hello name="abdo" obj={obj} arr={arr} />
            <Layout styles={{ border: "1px solid black" }}>
                <Status status="loading" />
            </Layout>
            <Button handleClick={(e, id) => console.log(e.target, id)} type="submit" />
            <Input value="abdo" handleChange={(e) => console.log(e.target.value)} />
        </>
    );
}
