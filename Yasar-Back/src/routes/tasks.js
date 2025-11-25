import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import Task from "../models/Task.js";

const router = express.Router();

// Apply authentication 
router.use(authenticate);

// Helper: ensure req.user exists
const requireUser = (req, res) => {
  if (!req.user || !req.user.id) {
    res.status(401).json({ message: "Unauthorized" });
    return false;
  }
  return true;
};

// GET all tasks for the authenticated user
router.get("/", async (req, res) => {
  if (!requireUser(req, res)) return;
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (err) {
    console.error("GET Tasks Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// CREATE a task
router.post("/", async (req, res) => {
  if (!requireUser(req, res)) return;
  try {
    const { title, description, status, dueDate } = req.body;
    if (!title || typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ message: "Title is required" });
    }

    const task = await Task.create({
      user: req.user.id,
      title: title.trim(),
      description: description || "",
      status: status || "todo",
      dueDate: dueDate || null,
    });

    res.status(201).json(task);
  } catch (err) {
    console.error("CREATE Task Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// UPDATE a task (only owner can update)
router.put("/:id", async (req, res) => {
  if (!requireUser(req, res)) return;
  try {
    const { id } = req.params;

    // Check valid ObjectId
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid task id" });
    }

    const task = await Task.findOne({ _id: id, user: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const editableFields = ["title", "description", "status", "dueDate"];
    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();
    res.json(task);
  } catch (err) {
    console.error("UPDATE Task Error:", err);
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid task id" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE a task (only owner can delete)
router.delete("/:id", async (req, res) => {
  if (!requireUser(req, res)) return;
  try {
    const { id } = req.params;

    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid task id" });
    }

    const task = await Task.findOneAndDelete({ _id: id, user: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    res.json({ message: "Task deleted successfully", taskId: id });
  } catch (err) {
    console.error("DELETE Task Error:", err);
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid task id" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
