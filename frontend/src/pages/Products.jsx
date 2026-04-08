import { useEffect, useState } from "react";
import api from "../api/api";

const Products = () => {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        api.get("/products").then(res => setProducts(res.data));
    }, []);

    return (
        <div className="container">
            <h2>Productos</h2>
            {products.map(p => (
                <div key={p.id}>
                    {p.name} - ${p.price}
                </div>
            ))}
        </div>
    );
};

export default Products;