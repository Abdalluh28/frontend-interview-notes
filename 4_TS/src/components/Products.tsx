import type { Product } from "../types/app";

type Props = {
    products: Product[];
};

const Products = ({ products }: Props) => {
    return (
        <ul>
            {products.map((product) => (
                <li key={product.id}>
                    {product.title} - ${product.price}
                </li>
            ))}
        </ul>
    );
};

export default Products;
