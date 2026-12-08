// app/kanban/page.js
"use client";

import Header from "@/components/Header/Header";
import React, { useState, useRef } from "react";

// Demo data (replace with your own)
const initialData = {
  Todo: [
    {
      Id: 1,
      Summary: "Design new dashboard layout",
      Priority: "High",
      Assignee: "Alex",
      Tag: "Design",
    },
    {
      Id: 2,
      Summary: "Write API documentation",
      Priority: "Medium",
      Assignee: "Sam",
      Tag: "Docs",
    },
    {
      Id: 3,
      Summary: "Set up CI/CD pipeline",
      Priority: "High",
      Assignee: "Jordan",
      Tag: "DevOps",
    },
  ],
  "In Progress": [
    {
      Id: 4,
      Summary: "Implement authentication flow",
      Priority: "High",
      Assignee: "Taylor",
      Tag: "Backend",
    },
    {
      Id: 5,
      Summary: "Build user profile page",
      Priority: "Low",
      Assignee: "Morgan",
      Tag: "Frontend",
    },
  ],
  Review: [
    {
      Id: 6,
      Summary: "Review pull request #42",
      Priority: "Medium",
      Assignee: "Alex",
      Tag: "Code Review",
    },
  ],
  Done: [
    {
      Id: 7,
      Summary: "Set up project repository",
      Priority: "Low",
      Assignee: "Sam",
      Tag: "Setup",
    },
    {
      Id: 8,
      Summary: "Initial wireframes approved",
      Priority: "Medium",
      Assignee: "Morgan",
      Tag: "Design",
    },
  ],
};

const priorityStyles: Record<string, string> = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

const tagStyles: Record<string, string> = {
  Design: "bg-purple-100 text-purple-700",
  Docs: "bg-blue-100 text-blue-700",
  DevOps: "bg-orange-100 text-orange-700",
  Backend: "bg-teal-100 text-teal-700",
  Frontend: "bg-pink-100 text-pink-700",
  "Code Review": "bg-indigo-100 text-indigo-700",
  Setup: "bg-gray-100 text-gray-700",
};

type KanbanTask = (typeof initialData)["Todo"][number];
type ColumnKey = keyof typeof initialData;
type DraggedItem = { item: KanbanTask; fromColumn: ColumnKey };

const Kanban = () => {
  const [columns, setColumns] = useState(initialData);
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ColumnKey | null>(null);
  const [newTaskColumn, setNewTaskColumn] = useState<ColumnKey | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const dragCounter = useRef<Record<string, number>>({});

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    item: KanbanTask,
    columnKey: ColumnKey,
  ) => {
    setDraggedItem({ item, fromColumn: columnKey });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", item.Id.toString());
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    columnKey: ColumnKey,
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(columnKey);
  };

  const handleDragEnter = (
    e: React.DragEvent<HTMLDivElement>,
    columnKey: ColumnKey,
  ) => {
    e.preventDefault();
    dragCounter.current[columnKey] = (dragCounter.current[columnKey] || 0) + 1;
  };

  const handleDragLeave = (
    e: React.DragEvent<HTMLDivElement>,
    columnKey: ColumnKey,
  ) => {
    dragCounter.current[columnKey] = (dragCounter.current[columnKey] || 0) - 1;
    if (dragCounter.current[columnKey] <= 0) {
      dragCounter.current[columnKey] = 0;
      if (dragOverColumn === columnKey) setDragOverColumn(null);
    }
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetColumn: ColumnKey,
  ) => {
    e.preventDefault();
    setDragOverColumn(null);
    if (!draggedItem) return;

    const { item, fromColumn } = draggedItem;
    if (fromColumn === targetColumn) {
      setDraggedItem(null);
      return;
    }

    setColumns((prev) => {
      const newCols = { ...prev };
      newCols[fromColumn] = newCols[fromColumn].filter((t) => t.Id !== item.Id);
      newCols[targetColumn] = [...newCols[targetColumn], item];
      return newCols;
    });
    setDraggedItem(null);
  };

  const handleAddTask = (columnKey: ColumnKey) => {
    if (!newTaskTitle.trim()) {
      setNewTaskColumn(null);
      setNewTaskTitle("");
      return;
    }
    const newTask = {
      Id: Date.now(),
      Summary: newTaskTitle.trim(),
      Priority: "Medium",
      Assignee: "Unassigned",
      Tag: "New",
    };
    setColumns((prev) => ({
      ...prev,
      [columnKey]: [...prev[columnKey], newTask],
    }));
    setNewTaskTitle("");
    setNewTaskColumn(null);
  };

  const deleteTask = (columnKey: ColumnKey, taskId: KanbanTask["Id"]) => {
    setColumns((prev) => ({
      ...prev,
      [columnKey]: prev[columnKey].filter((t) => t.Id !== taskId),
    }));
  };

  const columnKeys = Object.keys(columns) as ColumnKey[];

  return (
    <div className="m-2 md:m-10 mt-24 p-2 md:p-10 bg-white rounded-3xl">
      <Header category="App" title="Kanban" />

      <div className="mt-6">
        {/* Board */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {columnKeys.map((colKey) => (
            <div
              key={colKey}
              onDragOver={(e) => handleDragOver(e, colKey)}
              onDragEnter={(e) => handleDragEnter(e, colKey)}
              onDragLeave={(e) => handleDragLeave(e, colKey)}
              onDrop={(e) => handleDrop(e, colKey)}
              className={`
                flex flex-col rounded-2xl bg-gray-50 border transition-colors
                ${dragOverColumn === colKey ? "border-blue-400 bg-blue-50/50" : "border-gray-200"}
              `}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      colKey === "Todo"
                        ? "bg-gray-400"
                        : colKey === "In Progress"
                          ? "bg-blue-500"
                          : colKey === "Review"
                            ? "bg-yellow-500"
                            : "bg-green-500"
                    }`}
                  />
                  <h3 className="text-sm font-semibold text-gray-700">
                    {colKey}
                  </h3>
                  <span className="text-xs px-2 py-0.5 bg-white text-gray-500 rounded-full border border-gray-200">
                    {columns[colKey].length}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setNewTaskColumn(colKey);
                    setNewTaskTitle("");
                  }}
                  className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500 transition"
                  aria-label="Add task"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </button>
              </div>

              {/* Cards */}
              <div className="flex-1 p-3 space-y-2 min-h-[200px] max-h-[600px] overflow-y-auto">
                {columns[colKey].map((task) => (
                  <div
                    key={task.Id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task, colKey)}
                    className={`
                      group bg-white rounded-xl border border-gray-200 p-3 cursor-grab active:cursor-grabbing
                      hover:shadow-md hover:border-gray-300 transition-all
                      ${draggedItem?.item.Id === task.Id ? "opacity-50" : ""}
                    `}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-gray-800 leading-snug">
                        {task.Summary}
                      </p>
                      <button
                        onClick={() => deleteTask(colKey, task.Id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition"
                        aria-label="Delete task"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          priorityStyles[task.Priority] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {task.Priority}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          tagStyles[task.Tag] || "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {task.Tag}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold">
                          {task.Assignee.charAt(0)}
                        </div>
                        <span className="text-xs text-gray-500">
                          {task.Assignee}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">
                        #{task.Id}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Inline add task form */}
                {newTaskColumn === colKey && (
                  <div className="bg-white rounded-xl border-2 border-blue-400 p-2">
                    <input
                      autoFocus
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddTask(colKey);
                        if (e.key === "Escape") {
                          setNewTaskColumn(null);
                          setNewTaskTitle("");
                        }
                      }}
                      onBlur={() => handleAddTask(colKey)}
                      placeholder="Task title..."
                      className="w-full px-2 py-1.5 text-sm bg-transparent focus:outline-none"
                    />
                  </div>
                )}

                {columns[colKey].length === 0 && newTaskColumn !== colKey && (
                  <div className="flex items-center justify-center py-8 text-xs text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Kanban;
