import { randomUUID } from "node:crypto";
import { categories } from "../data/categories.data";
export const getCategories = (req, res) => {
    res.json(categories);
};
export const getCategoriesById = (req, res) => {
    const id = req.params.id;
    const category = categories.find(c => c.id === id);
    if (!category) {
        return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
};
export const createCategory = (req, res) => {
    const newCategory = {
        id: randomUUID(),
        name: req.body.name,
        description: req.body.description,
    };
    categories.push(newCategory);
    res.status(201).json(newCategory);
};
export const updateCategory = (req, res) => {
    const id = req.params.id;
    const category = categories.find(c => c.id === id);
    if (!category)
        return res.status(404).json({ message: "Category not found" });
    category.name = req.body.name ?? category.name;
    category.description = req.body.description ?? category.description;
    res.json(category);
};
export const deleteCategory = (req, res) => {
    const index = categories.findIndex(c => c.id === req.params.id);
    if (index === -1)
        return res.status(404).json({ message: "Category not found" });
    categories.splice(index, 1);
    res.status(204).send();
};
