import { randomUUID } from "node:crypto";
import { ProductModel } from "../models/product.model";
import { categoryModel } from "../models/category.model";
/**
 * GET ALL PRODUCTS
 * Public access
 */
/**
 * @swagger
 * tags:
 *   name: Product
 *   description: Product APIs
 */
/**
 * @swagger
 * /api/products/products:
 *  get:
 *    summary: Getting All products
 *    tags: [Products]
 *    descripotion: Get all products
 *
 * *    responses:
 *         '200':
 *          description: List of products
 *
 */
export const getProducts = async (_req, res) => {
    const products = await ProductModel.find();
    res.json(products);
};
/**
 * GET PRODUCT BY ID
 * Public access
 */
/**
 *
 * @swagger
 * /api/products/productById/{id}:
 *  get:
 *   summary: Get product by ID
 *  tags: [Products]
 *  description: Get a product by its ID
 *
 *  parameters:
 *      - in: path
 *        name: id
 *       required: true
 *      schema:
 *        type: string
 *       description: The product ID
 *  responses:
 *      '200':
 *        description: Product found
 *       400:
 *        description: Product ID is required
 *      404:
 *        description: Product not found
 */
export const getProductById = async (req, res) => {
    const { id } = req.params;
    if (!id) {
        return res.status(400).json({ message: "Product ID is required" });
    }
    const product = await ProductModel.findOne({ id });
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
};
/**
 * CREATE PRODUCT
 * Protected
 * Role: Admin / Vendor
 */
export const createProduct = async (req, res) => {
    const { name, price, description, categoryId, inStock, quantity } = req.body;
    if (!name || typeof name !== "string") {
        return res.status(400).json({ message: "Product name is required" });
    }
    if (typeof price !== "number" || price <= 0) {
        return res.status(400).json({ message: "Price must be a positive number" });
    }
    if (!categoryId || typeof categoryId !== "string") {
        return res.status(400).json({ message: "categoryId is required" });
    }
    if (inStock !== undefined && typeof inStock !== "boolean") {
        return res.status(400).json({ message: "inStock must be boolean" });
    }
    if (quantity !== undefined && (typeof quantity !== "number" || quantity < 0)) {
        return res.status(400).json({
            message: "Quantity must be a number greater than or equal to 0"
        });
    }
    // Validate category existence
    const categoryExists = await categoryModel.exists({ id: categoryId });
    if (!categoryExists) {
        return res.status(400).json({
            message: "Invalid categoryId. Category does not exist"
        });
    }
    const newProduct = await ProductModel.create({
        id: randomUUID(),
        name,
        price,
        description,
        categoryId,
        inStock: inStock ?? true,
        quantity: quantity ?? 0,
        // RBAC: track who created the product (admin or vendor)
        createdBy: req.userId
    });
    res.status(201).json(newProduct);
};
/**
 * UPDATE PRODUCT
 * Protected
 * Role: Admin (all products)
 * Vendor (own products – enforce later with RBAC)
 */
export const updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, price, description, categoryId, inStock, quantity } = req.body;
    const userId = req.userId;
    const role = req.role;
    if (name !== undefined && typeof name !== "string") {
        return res.status(400).json({ message: "Invalid product name" });
    }
    if (price !== undefined && (typeof price !== "number" || price <= 0)) {
        return res.status(400).json({ message: "Invalid product price" });
    }
    if (categoryId !== undefined) {
        const categoryExists = await categoryModel.exists({ id: categoryId });
        if (!categoryExists) {
            return res.status(400).json({ message: "Invalid categoryId" });
        }
    }
    if (inStock !== undefined && typeof inStock !== "boolean") {
        return res.status(400).json({ message: "inStock must be boolean" });
    }
    if (quantity !== undefined && (typeof quantity !== "number" || quantity < 0)) {
        return res.status(400).json({ message: "Invalid quantity" });
    }
    // Find product to enforce ownership for vendors
    const product = await ProductModel.findOne({ id });
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    // Vendors can only update their own products
    if (role === "vendor" && product.createdBy.toString() !== userId) {
        return res
            .status(403)
            .json({ message: "You can only update your own products" });
    }
    // Apply updates
    product.name = name ?? product.name;
    product.price = price ?? product.price;
    product.description = description ?? product.description;
    product.categoryId = categoryId ?? product.categoryId;
    if (inStock !== undefined)
        product.inStock = inStock;
    if (quantity !== undefined)
        product.quantity = quantity;
    await product.save();
    res.json(product);
};
/**
 * DELETE PRODUCT
 * Protected
 * Role: Admin / Vendor (own product)
 */
export const deleteProduct = async (req, res) => {
    const { id } = req.params;
    const userId = req.userId;
    const role = req.role;
    const product = await ProductModel.findOne({ id });
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    // Vendors can only delete their own products
    if (role === "vendor" && product.createdBy.toString() !== userId) {
        return res
            .status(403)
            .json({ message: "You can only delete your own products" });
    }
    await ProductModel.deleteOne({ id });
    res.status(204).send();
};
