import { randomUUID } from "node:crypto";
import { categoryModel } from "../models/category.model";
/**
 * GET ALL CATEGORIES
 * GET /api/categories
 */
export const getCategories = async (_req, res) => {
    const categories = await categoryModel.find();
    res.json(categories);
};
/**
 * GET CATEGORY BY ID
 * GET /api/categories/:id
 */
export const getCategoriesById = async (req, res) => {
    const { id } = req.params;
    // Validate ID
    if (!id) {
        return res.status(400).json({ message: "Category ID is required" });
    }
    const category = await categoryModel.findOne({ id });
    if (!category) {
        return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
};
/**
 * CREATE CATEGORY
 * POST /api/categories
 */
export const createCategory = async (req, res) => {
    const { name, description } = req.body;
    // Validate name
    if (!name || typeof name !== "string") {
        return res.status(400).json({
            message: "Category name is required and must be a string"
        });
    }
    // Prevent duplicate category names
    const nameExists = await categoryModel.exists({
        name: { $regex: new RegExp(`^${name}$`, "i") }
    });
    if (nameExists) {
        return res.status(400).json({
            message: "Category name already exists"
        });
    }
    // Create category
    const newCategory = await categoryModel.create({
        id: randomUUID(),
        name,
        description
    });
    res.status(201).json(newCategory);
};
/**
 * UPDATE CATEGORY
 * PUT /api/categories/:id
 */
export const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    // Validate name if provided
    if (name !== undefined && typeof name !== "string") {
        return res.status(400).json({
            message: "Category name must be a string"
        });
    }
    // Prevent duplicate names on update
    if (name) {
        const duplicate = await categoryModel.exists({
            id: { $ne: id },
            name: { $regex: new RegExp(`^${name}$`, "i") }
        });
        if (duplicate) {
            return res.status(400).json({
                message: "Another category with this name already exists"
            });
        }
    }
    const category = await categoryModel.findOneAndUpdate({ id }, { name, description }, { new: true });
    if (!category) {
        return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
};
/**
 * DELETE CATEGORY
 * DELETE /api/categories/:id
 */
export const deleteCategory = async (req, res) => {
    const { id } = req.params;
    const result = await categoryModel.findOneAndDelete({ id });
    if (!result) {
        return res.status(404).json({ message: "Category not found" });
    }
    res.status(204).send();
};
