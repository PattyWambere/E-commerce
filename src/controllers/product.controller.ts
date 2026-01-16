import { Request, Response } from "express";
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
 *   -name: Product
 *   description: Product APIs
 */


/**
 * @swagger
 * /api/products/products:
 *   get:
 *     summary: Get all products
 *     tags:
 *       - Products
 *     description: Get all products
 *     responses:
 *       200:
 *         description: List of products
 */

export const getProducts = async (_req: Request, res: Response) => {
  const products = await ProductModel.find();
  res.json(products);
};

/**
 * GET PRODUCT BY ID
 * Public access
 */


/**
 * @swagger
 * /api/products/productsById/{id}:
 *   get:
 *     summary: Get product by ID
 *     tags:
 *       - Products
 *     description: Get a product by its ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The product ID
 *     responses:
 *       200:
 *         description: Product found3
 *       404:
 *         description: Product not found
 */

export const getProductById = async (req: Request, res: Response) => {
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
/**
 * @swagger
 * /api/products/createProduct:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - categoryId
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: string
 *               inStock:
 *                 type: boolean
 *               quantity:
 *                 type: number
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (role restriction)
 */

export const createProduct = async (req: Request, res: Response) => {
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
    createdBy: (req as any).userId
  });

  res.status(201).json(newProduct);
};

/**
 * UPDATE PRODUCT
 * Protected
 * Role: Admin (all products)
 * Vendor (own products – enforce later with RBAC)
 */

/**
 * @swagger
 * /api/products/updateProduct/{id}:
 *   put:
 *     summary: Update a product
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: string
 *               inStock:
 *                 type: boolean
 *               quantity:
 *                 type: number
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       403:
 *         description: Vendor cannot update another vendor's product
 *       404:
 *         description: Product not found
 */

export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, price, description, categoryId, inStock, quantity } = req.body;
  const userId = (req as any).userId;
  const role = (req as any).role as "admin" | "vendor" | "customer" | undefined;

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
  if (inStock !== undefined) product.inStock = inStock;
  if (quantity !== undefined) product.quantity = quantity;

  await product.save();

  res.json(product);
};

/**
 * DELETE PRODUCT
 * Protected
 * Role: Admin / Vendor (own product)
 */

/**
 * @swagger
 * /api/products/deleteProduct/{id}:
 *   delete:
 *     summary: Delete a product
 *     tags: [Products]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Product deleted successfully
 *       403:
 *         description: Vendor cannot delete another vendor's product
 *       404:
 *         description: Product not found
 */

export const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).userId;
  const role = (req as any).role as "admin" | "vendor" | "customer" | undefined;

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