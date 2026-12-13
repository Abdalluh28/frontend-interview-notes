type Props = {
    children: React.ReactNode;
    styles: React.CSSProperties;
};

/*
if the children is a string, not a component
type Props = {
    children: string;
};
*/

const Layout = ({ children, styles }: Props) => {
    return <div style={styles}>{children}</div>;
};

export default Layout;
