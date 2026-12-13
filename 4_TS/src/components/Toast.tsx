type horizontalProps = "left" | "center" | "right";
type verticalProps = "top" | "center" | "bottom";

type Props = {
    // left-top | center-top | etc
    // dir: `${horizontalProps}-${verticalProps}`
    dir:
        | Exclude<`${horizontalProps}-${verticalProps}`, "center-center">
        | "center";
    // this is used to replace a value with another simplified value
};

const Toast = ({ dir }: Props) => {
    return (
        <div>
            <p>{dir}</p>
        </div>
    );
};

export default Toast;
