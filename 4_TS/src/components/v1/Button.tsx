/*
type Props = {
    handleClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
};
if there is one attribute only, we can call it like this:
<button onClick={handleClick}>Click me</button>;
*/

type Props = {
    handleClick: (e: React.MouseEvent<HTMLButtonElement>, id: number) => void;
} & React.ComponentProps<"button">; // this is used to get the rest of the props 
// instead of writing all of them one by one, like onBlue, onMouseEnter, etc


const Button = ({ handleClick, ...rest }: Props) => {
    const id = 1;
    return (
        <>
            <button onClick={(e) => handleClick(e, id)} {...rest}>Click me</button>
        </>
    );
};

export default Button;
