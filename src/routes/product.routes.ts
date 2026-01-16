import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();
router.get("/products", getProducts);
router.get("/productsById/:id", getProductById);


router.post("/createProduct", protect, authorize("admin", "vendor"), createProduct);
router.put("/updateProduct/:id", protect, authorize("admin", "vendor"), updateProduct);
router.delete("/deleteProduct/:id", protect, authorize("admin", "vendor"), deleteProduct);

export default router;