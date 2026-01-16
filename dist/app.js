import express from "express";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import { logger } from "./middleware/logger.middleware";
import { swaggerSpec } from "./swagger";
import categoryRoutes from "./routes/category.routes";
import productRoutes from "./routes/product.routes";
import cartRoutes from "./routes/cart.routes";
dotenv.config();
const app = express();
app.use(express.json());
app.use(logger);
// Swagger Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: "E-Commerce API Documentation"
}));
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
export default app;
