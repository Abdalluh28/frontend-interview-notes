// eslint-disable-next-line @typescript-eslint/no-unused-vars
const VARIANTS = ["primary", "secondary", "danger"] as const;
type Size = "sm" | "md" | "lg";

type Props = {
    variant: (typeof VARIANTS)[number];
    size?: Size;
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
    children: React.ReactNode;
};

const Button = ({ size = "md", ...props }: Props) => {
    return (
        <button
            className={`btn btn-${props.variant} btn-${size}`}
            onClick={props.onClick}
        >
            {props.children}
        </button>
    );
};

export default Button;
