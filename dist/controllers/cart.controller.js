import { randomUUID } from "crypto";
import { CartModel } from "../models/cart.model";
import { ProductModel } from "../models/product.model";
/**
 * GET USER CART
 * GET /api/cart
 */
export const getCart = async (req, res) => {
    const userId = req.userId; // Extract userId from authenticated request
    if (!userId) {
        return res.status(400).json({ message: "userId is required" });
    }
    const cart = await CartModel.findOne({ userId });
    res.json(cart ?? { userId, items: [] });
};
/**
 * ADD ITEM TO CART
 * POST /api/cart/items
 */
export const addItem = async (req, res) => {
    const userId = req.userId;
    const { productId, quantity } = req.body;
    if (!productId || typeof productId !== "string") {
        return res.status(400).json({ message: "productId is required" });
    }
    if (typeof quantity !== "number" || quantity <= 0) {
        return res.status(400).json({
            message: "Quantity must be a number greater than 0"
        });
    }
    const product = await ProductModel.findOne({ id: productId });
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    if (!product.inStock || product.quantity < quantity) {
        return res.status(400).json({
            message: "Not enough stock available"
        });
    }
    let cart = await CartModel.findOne({ userId });
    if (!cart) {
        cart = await CartModel.create({
            userId,
            items: []
        });
    }
    const existingItem = cart.items.find(item => item.productId === productId);
    if (existingItem) {
        existingItem.quantity += quantity;
        await cart.save();
        return res.json(existingItem);
    }
    const newItem = {
        id: randomUUID(),
        productId,
        quantity
    };
    cart.items.push(newItem);
    await cart.save();
    res.status(201).json(newItem);
};
/**
 * UPDATE CART ITEM
 * PUT /api/cart/items/:id
 */
export const updateItem = async (req, res) => {
    const userId = req.userId;
    const { id } = req.params;
    const { quantity } = req.body;
    if (typeof quantity !== "number" || quantity <= 0) {
        return res.status(400).json({
            message: "Quantity must be greater than 0"
        });
    }
    const cart = await CartModel.findOne({ userId });
    if (!cart)
        return res.status(404).json({ message: "Cart not found" });
    const item = cart.items.find(i => i.id === id);
    if (!item)
        return res.status(404).json({ message: "Item not found" });
    const product = await ProductModel.findOne({ id: item.productId });
    if (!product || product.quantity < quantity) {
        return res.status(400).json({
            message: "Not enough stock available"
        });
    }
    item.quantity = quantity;
    await cart.save();
    res.json(item);
};
/**
 * DELETE CART ITEM
 * DELETE /api/cart/items/:id
 */
export const deleteItem = async (req, res) => {
    const userId = req.userId;
    const { id } = req.params;
    const cart = await CartModel.findOne({ userId });
    if (!cart)
        return res.status(404).json({ message: "Cart not found" });
    const exists = cart.items.some(i => i.id === id);
    if (!exists)
        return res.status(404).json({ message: "Item not found" });
    cart.items = cart.items.filter(i => i.id !== id);
    await cart.save();
    res.status(204).send();
};
/**
 * CLEAR CART
 * DELETE /api/cart
 */
export const clearCart = async (req, res) => {
    const userId = req.userId;
    const cart = await CartModel.findOneAndDelete({ userId });
    if (!cart) {
        return res.status(404).json({ message: "Cart not found" });
    }
    res.status(204).send();
};
