import { randomUUID } from "crypto";
import { products } from "../data/products.data";
export const getProducts = (_req, res) => {
    res.json(products);
};
export const getProductById = (req, res) => {
    const product = products.find(p => p.id === req.params.id);
    if (!product)
        return res.status(404).json({ message: "Product not found" });
    res.json(product);
};
export const createProduct = (req, res) => {
    const newProduct = {
        id: randomUUID(),
        name: req.body.name,
        price: req.body.price,
        description: req.body.description,
        categoryId: req.body.categoryId,
        inStock: req.body.inStock,
        quantity: req.body.quantity,
    };
    products.push(newProduct);
    res.status(201).json(newProduct);
};
export const updateProduct = (req, res) => {
    const product = products.find(p => p.id === req.params.id);
    if (!product)
        return res.status(404).json({ message: "Product not found" });
    Object.assign(product, req.body);
    res.json(product);
};
export const deleteProduct = (req, res) => {
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1)
        return res.status(404).json({ message: "Product not found" });
    products.splice(index, 1);
    res.status(204).send();
};
