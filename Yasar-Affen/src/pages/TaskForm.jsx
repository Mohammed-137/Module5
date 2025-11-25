import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";

const toDateInputValue = (value) => {
  if (!value) return "";
  try {
    const d =
      typeof value === "string" || typeof value === "number"
        ? new Date(value)
        : value;
    if (Number.isNaN(d.getTime())) return "";
    // yyyy-mm-dd
    return d.toISOString().slice(0, 10);
  } catch {
    return "";
  }
};

export default function TaskForm({
  editing = null,
  onCancel = () => {},
  onCreate = async () => {},
  onUpdate = async () => {},
}) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [status, setStatus] = useState(editing?.status ?? "todo");
  const [dueDate, setDueDate] = useState(toDateInputValue(editing?.dueDate));
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    setTitle(editing?.title ?? "");
    setDescription(editing?.description ?? "");
    setStatus(editing?.status ?? "todo");
    setDueDate(toDateInputValue(editing?.dueDate));
    setErr("");
  }, [editing]);

  const reset = () => {
    setTitle("");
    setDescription("");
    setStatus("todo");
    setDueDate("");
    setErr("");
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setErr("");
    if (!title.trim()) {
      setErr("Title required");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        dueDate: dueDate || null,
      };

      if (editing) {
        await onUpdate(editing._id, payload);
      } else {
        await onCreate(payload);
        reset();
      }
    } catch (error) {
      setErr(error?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white p-4 rounded-lg shadow">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">
          {editing ? "Edit Task" : "New Task"}
        </h3>
      </div>

      {err && <div className="text-red-600 mb-2">{err}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="p-2 border rounded"
          aria-label="Title"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="p-2 border rounded"
          aria-label="Status"
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
        className="w-full mt-3 p-2 border rounded"
        rows="3"
        aria-label="Description"
      />

      <div className="mt-3 flex items-center gap-3">
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="p-2 border rounded"
          aria-label="Due Date"
        />
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => {
              // reset local state to editing values if editing, else clear
              if (editing) {
                setTitle(editing.title ?? "");
                setDescription(editing.description ?? "");
                setStatus(editing.status ?? "todo");
                setDueDate(toDateInputValue(editing.dueDate));
                setErr("");
              } else {
                reset();
              }
              onCancel();
            }}
            className="px-4 py-2 rounded border"
          >
            Back Page
          </button>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-green-600 text-white rounded disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </form>
  );
}

TaskForm.propTypes = {
  editing: PropTypes.object,
  onCancel: PropTypes.func,
  onCreate: PropTypes.func,
  onUpdate: PropTypes.func,
};
