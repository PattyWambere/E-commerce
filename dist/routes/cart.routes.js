import { Router } from "express";
import { getCart, addItem, updateItem, deleteItem, clearCart } from "../controllers/cart.controller";
const router = Router();
router.get("/:userId", getCart);
router.post("/:userId/items", addItem);
router.put("/:userId/items/:id", updateItem);
router.delete("/:userId/items/:id", deleteItem);
router.delete("/:userId", clearCart);
export default router;
