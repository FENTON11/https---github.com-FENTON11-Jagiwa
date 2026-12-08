
"use client";

import Header from "@/components/Header/Header";
import React, { useState, useRef, DragEvent } from "react";

// ─── Types ────────────────────────────────────────────────────────────
type Priority = "High" | "Medium" | "Low";
type Tag = "Design" | "Docs" | "DevOps" | "Backend" | "Frontend" | "Code Review" | "Setup" | "New";
type ColumnKey = "Todo" | "In Progress" | "Review" | "Done";

interface Task {
  Id: number;
  Summary: string;
  Priority: Priority;
  Assignee: string;
  Tag: Tag;
}

type Board = Record<ColumnKey, Task[]>;
interface DraggedItem { item: Task; fromColumn: ColumnKey }
type CollapsedColumns = Partial<Record<ColumnKey, boolean>>;

// ─── Demo data ────────────────────────────────────────────────────────
const initialData: Board = {
  Todo: [
    { Id: 1, Summary: "Design new dashboard layout", Priority: "High", Assignee: "Alex", Tag: "Design" },
    { Id: 2, Summary: "Write API documentation", Priority: "Medium", Assignee: "Sam", Tag: "Docs" },
    { Id: 3, Summary: "Set up CI/CD pipeline", Priority: "High", Assignee: "Jordan", Tag: "DevOps" },
  ],
  "In Progress": [
    { Id: 4, Summary: "Implement authentication flow", Priority: "High", Assignee: "Taylor", Tag: "Backend" },
    { Id: 5, Summary: "Build user profile page", Priority: "Low", Assignee: "Morgan", Tag: "Frontend" },
  ],
  Review: [
    { Id: 6, Summary: "Review pull request #42", Priority: "Medium", Assignee: "Alex", Tag: "Code Review" },
  ],
  Done: [
    { Id: 7, Summary: "Set up project repository", Priority: "Low", Assignee: "Sam", Tag: "Setup" },
    { Id: 8, Summary: "Initial wireframes approved", Priority: "Medium", Assignee: "Morgan", Tag: "Design" },
  ],
};

// ─── Style maps ───────────────────────────────────────────────────────
const priorityStyles: Record<Priority, string> = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

const tagStyles: Record<Tag, string> = {
  Design: "bg-purple-100 text-purple-700",
  Docs: "bg-blue-100 text-blue-700",
  DevOps: "bg-orange-100 text-orange-700",
  Backend: "bg-teal-100 text-teal-700",
  Frontend: "bg-pink-100 text-pink-700",
  "Code Review": "bg-indigo-100 text-indigo-700",
  Setup: "bg-gray-100 text-gray-700",
  New: "bg-gray-100 text-gray-700",
};

const columnDot: Record<ColumnKey, string> = {
  Todo: "bg-gray-400",
  "In Progress": "bg-blue-500",
  Review: "bg-yellow-500",
  Done: "bg-green-500",
};

// ─── Component ────────────────────────────────────────────────────────
const Kanban = () => {
  const [columns, setColumns] = useState<Board>(initialData);
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ColumnKey | null>(null);
  const [newTaskColumn, setNewTaskColumn] = useState<ColumnKey | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState<string>("");
  const [collapsedColumns, setCollapsedColumns] = useState<CollapsedColumns>({});
  const dragCounter = useRef<Partial<Record<ColumnKey, number>>>({});

  const toggleColumn = (colKey: ColumnKey) => {
    setCollapsedColumns((prev) => ({ ...prev, [colKey]: !prev[colKey] }));
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, item: Task, columnKey: ColumnKey) => {
    setDraggedItem({ item, fromColumn: columnKey });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", item.Id.toString());
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, columnKey: ColumnKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(columnKey);
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>, columnKey: ColumnKey) => {
    e.preventDefault();
    dragCounter.current[columnKey] = (dragCounter.current[columnKey] || 0) + 1;
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>, columnKey: ColumnKey) => {
    dragCounter.current[columnKey] = (dragCounter.current[columnKey] || 0) - 1;
    if ((dragCounter.current[columnKey] || 0) <= 0) {
      dragCounter.current[columnKey] = 0;
      if (dragOverColumn === columnKey) setDragOverColumn(null);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, targetColumn: ColumnKey) => {
    e.preventDefault();
    setDragOverColumn(null);
    if (!draggedItem) return;

    const { item, fromColumn } = draggedItem;
    if (fromColumn === targetColumn) {
      setDraggedItem(null);
      return;
    }

    setColumns((prev) => {
      const newCols: Board = { ...prev };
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
    const newTask: Task = {
      Id: Date.now(),
      Summary: newTaskTitle.trim(),
      Priority: "Medium",
      Assignee: "Unassigned",
      Tag: "New",
    };
    setColumns((prev) => ({ ...prev, [columnKey]: [...prev[columnKey], newTask] }));
    setNewTaskTitle("");
    setNewTaskColumn(null);
  };

  const deleteTask = (columnKey: ColumnKey, taskId: number) => {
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
        {/* Flex row so columns can shrink/grow sideways */}
        <div className="flex gap-4 items-stretch overflow-x-auto pb-2">
          {columnKeys.map((colKey) => {
            const isCollapsed = !!collapsedColumns[colKey];

            return (
              <div
                key={colKey}
                onDragOver={(e) => handleDragOver(e, colKey)}
                onDragEnter={(e) => handleDragEnter(e, colKey)}
                onDragLeave={(e) => handleDragLeave(e, colKey)}
                onDrop={(e) => handleDrop(e, colKey)}
                className={`
                  flex flex-col rounded-2xl bg-gray-50 border transition-all duration-300
                  ${dragOverColumn === colKey ? "border-blue-400 bg-blue-50/50" : "border-gray-200"}
                  ${isCollapsed ? "w-14 flex-none" : "flex-1 min-w-[260px]"}
                `}
              >
                {/* ── Collapsed sideways view ── */}
                {isCollapsed ? (
                  <button
                    onClick={() => toggleColumn(colKey)}
                    className="flex flex-col items-center gap-3 py-4 h-full w-full hover:bg-gray-100 rounded-2xl transition"
                    title={`Expand ${colKey}`}
                    aria-expanded={false}
                  >
                    {/* Expand chevron */}
                    <svg
                      className="w-4 h-4 text-gray-400 rotate-90"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>

                    <span className={`w-2.5 h-2.5 rounded-full ${columnDot[colKey]}`} />

                    {/* Vertical title */}
                    <span
                      className="text-sm font-semibold text-gray-700 whitespace-nowrap"
                      style={{ writingMode: "vertical-rl" }}
                    >
                      {colKey}
                    </span>

                    <span className="text-xs px-1.5 py-0.5 bg-white text-gray-500 rounded-full border border-gray-200">
                      {columns[colKey].length}
                    </span>

                    {/* Bottom chevron hint */}
                    <svg
                      className="w-3 h-3 text-gray-300 rotate-90 mt-auto"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                ) : (
                  <>
                    {/* ── Expanded header ── */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                      <button
                        onClick={() => toggleColumn(colKey)}
                        className="flex items-center gap-2 flex-1 text-left group/col"
                        aria-expanded={true}
                        title="Collapse column"
                      >
                        <svg
                          className="w-4 h-4 text-gray-400 transition-transform duration-200 -rotate-90 group-hover/col:rotate-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span className={`w-2.5 h-2.5 rounded-full ${columnDot[colKey]}`} />
                        <h3 className="text-sm font-semibold text-gray-700 group-hover/col:text-gray-900">
                          {colKey}
                        </h3>
                        <span className="text-xs px-2 py-0.5 bg-white text-gray-500 rounded-full border border-gray-200">
                          {columns[colKey].length}
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setNewTaskColumn(colKey);
                          setNewTaskTitle("");
                        }}
                        className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500 transition"
                        aria-label="Add task"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>

                    {/* ── Expanded body ── */}
                    <div className="flex-1 p-3 space-y-2 min-h-[200px] max-h-[600px] overflow-y-auto">
                      {columns[colKey].map((task) => (
                        <div
                          key={task.Id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task, colKey)}
                          className={`
                            group bg-white rounded-xl border border-gray-200 p-3
                            cursor-grab active:cursor-grabbing
                            hover:shadow-md hover:border-gray-300 transition-all
                            ${draggedItem?.item.Id === task.Id ? "opacity-50" : ""}
                          `}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-gray-800 leading-snug flex-1">
                              {task.Summary}
                            </p>
                            <button
                              onClick={() => deleteTask(colKey, task.Id)}
                              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition"
                              aria-label="Delete task"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-1.5 mt-3">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityStyles[task.Priority]}`}>
                              {task.Priority}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${tagStyles[task.Tag]}`}>
                              {task.Tag}
                            </span>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold">
                                {task.Assignee.charAt(0)}
                              </div>
                              <span className="text-xs text-gray-500">{task.Assignee}</span>
                            </div>
                            <span className="text-[10px] text-gray-400">#{task.Id}</span>
                          </div>
                        </div>
                      ))}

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
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Kanban;
