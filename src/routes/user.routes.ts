import { Router } from "express";
import {
  getUsers,
  updateUser,
  deleteUser,
} from "../controllers/user.controller";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

const router = Router();

// Admin-only user management
router.get("/getUsers", protect, authorize("admin"), getUsers);
router.put("/updateUser/:id", protect, authorize("admin"), updateUser);
router.delete("/deleteUser/:id", protect, authorize("admin"), deleteUser);

export default router;