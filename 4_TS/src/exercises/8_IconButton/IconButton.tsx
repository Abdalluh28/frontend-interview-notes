type Props = {
    icon: React.ReactNode;
    label?: string;
} & Omit<React.ComponentProps<"button">, "children">;

const IconButton = ({ icon, label, ...rest }: Props) => {
    return (
        <button {...rest} aria-label={rest["aria-label"] ?? (label ? undefined : "Button")}>
            {icon}
            {label && <span >{label}</span>}
        </button>
    );
};

export default IconButton;
