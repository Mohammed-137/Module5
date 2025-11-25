import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import TaskCard from "../components/TaskCard";
import TaskForm from "./TaskForm";

export default function Dashboard() {
  const { api } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (err) {
      setError("Could not load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (payload) => {
    const res = await api.post("/tasks", payload);
    setTasks((prev) => [res.data, ...prev]);
    setShowForm(false);
  };

  const onUpdate = async (id, payload) => {
    const res = await api.put(`/tasks/${id}`, payload);
    setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
    setEditing(null);
    setShowForm(false);
  };

  const onDelete = async (task) => {
    if (!confirm("Delete this task?")) return;
    await api.delete(`/tasks/${task._id}`);
    setTasks((prev) =>
      prev.filter((t) => (t._1d !== task._id ? true : t._id !== task._id))
    );
    // Note: above line had a bug earlier, ensure filter uses _id
    // but to be safe we'll use:
    setTasks((prev) => prev.filter((t) => t._id !== task._id));
  };

  const onEdit = (task) => {
    setEditing(task);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Your Tasks</h1>
        <div>
          <button
            onClick={() => {
              setEditing(null);
              setShowForm((s) => !s);
            }}
            className="px-4 py-2 bg-indigo-600 text-white rounded"
          >
            {showForm ? "Close" : "Add Task"}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="mb-6">
          <TaskForm
            editing={editing}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
            onCreate={onCreate}
            onUpdate={onUpdate}
          />
        </div>
      )}

      {loading ? <div>Loading...</div> : null}
      {error && <div className="text-red-600 mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.length === 0 && !loading && (
          <div className="text-slate-500">No tasks yet</div>
        )}
        {tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
