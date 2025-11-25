import React from "react";
import PropTypes from "prop-types";

const formatDate = (value) => {
  if (!value) return null;
  try {
    const d =
      typeof value === "string" || typeof value === "number"
        ? new Date(value)
        : value;
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString();
  } catch {
    return null;
  }
};

export default function TaskCard({
  task = {},
  onEdit = () => {},
  onDelete = () => {},
}) {
  const due = formatDate(task.dueDate) || "No due";

  const statusColor =
    {
      todo: "bg-yellow-100 text-yellow-800",
      "in-progress": "bg-blue-100 text-blue-800",
      done: "bg-green-100 text-green-800",
    }[task?.status] || "bg-slate-100 text-slate-800";

  const created = formatDate(task?.createdAt) || "";

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm card-hover transition-transform">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-slate-800 truncate">
            {task?.title || "Untitled"}
          </h3>
          <p className="text-sm text-slate-500 mt-2">
            {task?.description ? task.description : "No description"}
          </p>

          <div className="flex items-center gap-3 mt-3">
            <span
              aria-label={`status: ${task?.status || "unknown"}`}
              className={`px-2 py-1 rounded-md text-xs font-medium ${statusColor}`}
            >
              {task?.status || "unknown"}
            </span>
            <span className="text-xs text-slate-400">Due: {due}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 ml-4">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="px-3 py-1 rounded-md border text-sm hover:bg-slate-50"
            title="Edit task"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="px-3 py-1 rounded-md bg-red-50 text-red-600 text-sm hover:bg-red-100"
            title="Delete task"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="text-xs text-slate-300 mt-3">
        Created: {created ? created : "Unknown"}
      </div>
    </div>
  );
}

TaskCard.propTypes = {
  task: PropTypes.object,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};
