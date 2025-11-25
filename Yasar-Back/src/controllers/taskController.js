// backend/controllers/taskController.js
import Task from "../models/Task.js";
import mongoose from "mongoose";

const createTask = async (req, res) => {
  try {
    const data = { ...req.body };
    // Use the same field name as the schema: "user"
    if (req.user?.id) data.user = req.user.id;
    const task = await Task.create(data);
    return res.status(201).json(task);
  } catch (err) {
    console.error("createTask error:", err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const filter = {};
    if (req.user?.id) filter.user = req.user.id;
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (err) {
    console.error("getTasks error:", err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }

    // Only allow owner (user) to update their task
    const task = await Task.findOneAndUpdate(
      { _id: id, user: req.user?.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res
        .status(404)
        .json({ message: "Task not found or unauthorized" });
    }

    return res.json(task);
  } catch (err) {
    console.error("updateTask error:", err);
    if (err.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "Validation error", error: err.message });
    }
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }

    const task = await Task.findOneAndDelete({ _id: id, user: req.user?.id });
    if (!task) {
      return res
        .status(404)
        .json({ message: "Task not found or unauthorized" });
    }
    return res.json({ message: "Task deleted", taskId: id });
  } catch (err) {
    console.error("deleteTask error:", err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

export default { createTask, getTasks, updateTask, deleteTask };
