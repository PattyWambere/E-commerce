import { userModel } from '../models/user.model';
export const getUsers = async (_req, res) => {
    const users = await userModel.find().select("-password");
    res.json(users);
};
export const updateUser = async (req, res) => {
    const user = await userModel.findByIdAndUpdate(req.params.id, req.body, { new: true }).select("-password");
    if (!user)
        return res.status(404).json({ message: "User not found" });
    res.json(user);
};
export const deleteUser = async (req, res) => {
    await userModel.findByIdAndDelete(req.params.id);
    res.status(204).send();
};
