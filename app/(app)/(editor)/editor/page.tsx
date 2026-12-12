// app/editor/page.tsx
"use client";

import Header from "@/components/Header/Header";
import { listEditorNotesAction, saveEditorNoteAction } from "@/lib/actions/editor";
import type { EditorNoteDto } from "@/lib/editor/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, Plus, Save, Search } from "lucide-react";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────
interface ToolbarButton {
  id: string;
  label: string;
  icon: React.ReactNode;
  command: string;
  value?: string;
  shortcut?: string;
}

// ─── Icons ────────────────────────────────────────────────────────────
const icons = {
  bold: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6zM6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z"
      />
    </svg>
  ),
  italic: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 4h8M6 20h8M14 4l-4 16"
      />
    </svg>
  ),
  underline: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 4v6a6 6 0 0012 0V4M4 20h16"
      />
    </svg>
  ),
  strike: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 12h16M16 6a4 4 0 00-4-2H9a3 3 0 000 6h6a3 3 0 010 6h-3a4 4 0 01-4-2"
      />
    </svg>
  ),
  h1: <span className="text-xs font-bold">H1</span>,
  h2: <span className="text-xs font-bold">H2</span>,
  h3: <span className="text-xs font-bold">H3</span>,
  paragraph: <span className="text-xs font-semibold">P</span>,
  ul: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
      />
    </svg>
  ),
  ol: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"
      />
    </svg>
  ),
  quote: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 7h4v6H7zM7 13c0 2.5 1.5 4 4 4M13 7h4v6h-4zM13 13c0 2.5 1.5 4 4 4"
      />
    </svg>
  ),
  code: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 6L2 12l6 6M16 6l6 6-6 6"
      />
    </svg>
  ),
  link: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"
      />
    </svg>
  ),
  image: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16l4-4 4 4 4-4 4 4M4 4h16v16H4zM9 9h.01"
      />
    </svg>
  ),
  clear: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 6l12 12M6 18L18 6"
      />
    </svg>
  ),
  undo: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 14l-5-5 5-5M4 9h11a6 6 0 010 12h-4"
      />
    </svg>
  ),
  redo: (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 14l5-5-5-5M20 9H9a6 6 0 000 12h4"
      />
    </svg>
  ),
};

// ─── Toolbar configuration ────────────────────────────────────────────
const toolbarGroups: ToolbarButton[][] = [
  [
    {
      id: "undo",
      label: "Undo",
      icon: icons.undo,
      command: "undo",
      shortcut: "Ctrl+Z",
    },
    {
      id: "redo",
      label: "Redo",
      icon: icons.redo,
      command: "redo",
      shortcut: "Ctrl+Y",
    },
  ],
  [
    {
      id: "bold",
      label: "Bold",
      icon: icons.bold,
      command: "bold",
      shortcut: "Ctrl+B",
    },
    {
      id: "italic",
      label: "Italic",
      icon: icons.italic,
      command: "italic",
      shortcut: "Ctrl+I",
    },
    {
      id: "underline",
      label: "Underline",
      icon: icons.underline,
      command: "underline",
      shortcut: "Ctrl+U",
    },
    {
      id: "strike",
      label: "Strikethrough",
      icon: icons.strike,
      command: "strikeThrough",
    },
  ],
  [
    {
      id: "h1",
      label: "Heading 1",
      icon: icons.h1,
      command: "formatBlock",
      value: "h1",
    },
    {
      id: "h2",
      label: "Heading 2",
      icon: icons.h2,
      command: "formatBlock",
      value: "h2",
    },
    {
      id: "h3",
      label: "Heading 3",
      icon: icons.h3,
      command: "formatBlock",
      value: "h3",
    },
    {
      id: "p",
      label: "Paragraph",
      icon: icons.paragraph,
      command: "formatBlock",
      value: "p",
    },
  ],
  [
    {
      id: "ul",
      label: "Bullet list",
      icon: icons.ul,
      command: "insertUnorderedList",
    },
    {
      id: "ol",
      label: "Numbered list",
      icon: icons.ol,
      command: "insertOrderedList",
    },
    {
      id: "quote",
      label: "Blockquote",
      icon: icons.quote,
      command: "formatBlock",
      value: "blockquote",
    },
    {
      id: "code",
      label: "Code block",
      icon: icons.code,
      command: "formatBlock",
      value: "pre",
    },
  ],
  [
    {
      id: "link",
      label: "Insert link",
      icon: icons.link,
      command: "createLink",
    },
    {
      id: "image",
      label: "Insert image",
      icon: icons.image,
      command: "insertImage",
    },
    {
      id: "clear",
      label: "Clear formatting",
      icon: icons.clear,
      command: "removeFormat",
    },
  ],
];

function formatNoteDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function getNoteSearchText(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

// ─── Component ────────────────────────────────────────────────────────
const Editor = () => {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedSelection = useRef<Range | null>(null);
  const [activeCommands, setActiveCommands] = useState<Set<string>>(new Set());
  const [wordCount, setWordCount] = useState<number>(0);
  const [charCount, setCharCount] = useState<number>(0);
  const [showLinkDialog, setShowLinkDialog] = useState<boolean>(false);
  const [linkUrl, setLinkUrl] = useState<string>("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [notes, setNotes] = useState<EditorNoteDto[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [savingNote, setSavingNote] = useState(false);
  const [noteSearch, setNoteSearch] = useState("");
  const filteredNotes = notes.filter((note) =>
    `${note.title} ${getNoteSearchText(note.contentHtml)}`
      .toLowerCase()
      .includes(noteSearch.trim().toLowerCase()),
  );

  useEffect(() => {
    let cancelled = false;
    async function loadNotes() {
      try {
        const result = await listEditorNotesAction();
        if (!result.success) throw new Error(result.error);
        if (cancelled) return;
        setNotes(result.data);
        setSelectedNoteId(result.data[0]?.id ?? "");
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error ? error.message : "Your notes could not be loaded.",
          );
        }
      } finally {
        if (!cancelled) setLoadingNotes(false);
      }
    }
    void loadNotes();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Track active formatting ──────────────────────────────────────
  const updateActiveCommands = useCallback(() => {
    const active = new Set<string>();
    const cmds = [
      "bold",
      "italic",
      "underline",
      "strikeThrough",
      "insertUnorderedList",
      "insertOrderedList",
    ];
    for (let i = 0; i < cmds.length; i++) {
      try {
        if (document.queryCommandState(cmds[i])) active.add(cmds[i]);
      } catch {
        /* ignore */
      }
    }
    setActiveCommands(active);
  }, []);

  // ─── Word / char count ────────────────────────────────────────────
  const updateCounts = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || "";
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    setWordCount(words);
    setCharCount(text.length);
  }, []);

  useEffect(() => {
    if (loadingNotes || !editorRef.current) return;
    const note = notes.find((item) => item.id === selectedNoteId);
    editorRef.current.innerHTML = note?.contentHtml ?? "";
    setNoteTitle(note?.title ?? "");
    updateCounts();
  }, [loadingNotes, notes, selectedNoteId, updateCounts]);

  // ─── Save caret position whenever selection changes ───────────────
  useEffect(() => {
    const saveSel = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (
        editorRef.current &&
        editorRef.current.contains(range.commonAncestorContainer)
      ) {
        savedSelection.current = range.cloneRange();
      }
      updateActiveCommands();
    };
    document.addEventListener("selectionchange", saveSel);
    return () => document.removeEventListener("selectionchange", saveSel);
  }, [updateActiveCommands]);

  // ─── Restore caret before running a command ──────────────────────
  const restoreSelection = () => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel && savedSelection.current) {
      sel.removeAllRanges();
      sel.addRange(savedSelection.current);
    }
  };

  // ─── Execute a toolbar command ────────────────────────────────────
  const exec = (command: string, value?: string) => {
    // Link: save selection, open dialog
    if (command === "createLink") {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        savedSelection.current = sel.getRangeAt(0).cloneRange();
      }
      setLinkUrl("");
      setShowLinkDialog(true);
      return;
    }

    // Image: prompt for URL
    if (command === "insertImage") {
      const url = window.prompt("Image URL:");
      if (url) {
        restoreSelection();
        document.execCommand("insertImage", false, url);
        updateCounts();
      }
      return;
    }

    // formatBlock: toggle back to paragraph if same block is active
    if (command === "formatBlock" && value) {
      try {
        const current = (document.queryCommandValue("formatBlock") || "")
          .toLowerCase()
          .replace(/[<>]/g, "");
        if (current === value.toLowerCase()) {
          value = "p";
        }
      } catch {
        /* ignore */
      }
    }

    restoreSelection();
    document.execCommand(command, false, value);
    updateActiveCommands();
    updateCounts();
  };

  // ─── Confirm link dialog ──────────────────────────────────────────
  const insertLink = () => {
    if (linkUrl.trim()) {
      restoreSelection();
      document.execCommand("createLink", false, linkUrl.trim());
      updateCounts();
    }
    setShowLinkDialog(false);
    setLinkUrl("");
  };

  async function saveNote() {
    if (savingNote || loadingNotes) return;
    setSavingNote(true);
    const noteId = selectedNoteId || null;
    try {
      const result = await saveEditorNoteAction(noteId, {
        title: noteTitle,
        contentHtml: editorRef.current?.innerHTML ?? "",
      });
      if (!result.success) throw new Error(result.error);
      setNotes((current) =>
        [result.data, ...current.filter((note) => note.id !== result.data.id)].sort(
          (left, right) =>
            new Date(right.updatedAt).getTime() -
            new Date(left.updatedAt).getTime(),
        ),
      );
      setSelectedNoteId(result.data.id);
      setNoteTitle(result.data.title);
      setSavedAt(new Date().toLocaleTimeString());
      toast.success(noteId ? "Note updated." : "Draft saved.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The note could not be saved.",
      );
    } finally {
      setSavingNote(false);
    }
  }

  function startNewNote() {
    setSelectedNoteId("");
    setNoteTitle("");
    setSavedAt(null);
    if (editorRef.current) editorRef.current.innerHTML = "";
    updateCounts();
  }

  // ─── Keyboard shortcuts ───────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const isMod = e.ctrlKey || e.metaKey;
    if (!isMod) return;
    const key = e.key.toLowerCase();
    if (key === "b") {
      e.preventDefault();
      exec("bold");
    } else if (key === "s") {
      e.preventDefault();
      void saveNote();
    } else if (key === "i") {
      e.preventDefault();
      exec("italic");
    } else if (key === "u") {
      e.preventDefault();
      exec("underline");
    } else if (key === "z") {
      e.preventDefault();
      exec("undo");
    } else if (key === "y") {
      e.preventDefault();
      exec("redo");
    }
  };

  return (
    <div className="m-2 md:m-10 mt-24 p-2 md:p-10 bg-white rounded-3xl">
      <Header category="App" title="Editor" />

      <div className="mx-auto mt-6 max-w-7xl">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gray-200 p-4">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="note-title"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Note title
              </label>
              <Input
                id="note-title"
                value={noteTitle}
                onChange={(event) => setNoteTitle(event.target.value)}
                placeholder="Give your note a title"
                maxLength={120}
                disabled={loadingNotes || savingNote}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={startNewNote}
              disabled={loadingNotes || savingNote}
            >
              <Plus aria-hidden="true" />
              New draft
            </Button>
          </div>

          {/* ─── Toolbar ─── */}
          <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50/70 px-3 py-2">
            {toolbarGroups.map((group, gi) => (
              <React.Fragment key={gi}>
                <div className="flex items-center gap-0.5">
                  {group.map((btn) => {
                    const isActive = activeCommands.has(btn.command);
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        disabled={loadingNotes || savingNote}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => exec(btn.command, btn.value)}
                        title={
                          btn.shortcut
                            ? btn.label + " (" + btn.shortcut + ")"
                            : btn.label
                        }
                        className={
                          "flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 transition hover:bg-white hover:text-gray-900 hover:shadow-sm " +
                          (isActive
                            ? "bg-white text-blue-600 shadow-sm ring-1 ring-blue-200"
                            : "")
                        }
                        aria-label={btn.label}
                        aria-pressed={isActive}
                      >
                        {btn.icon}
                      </button>
                    );
                  })}
                </div>
                {gi < toolbarGroups.length - 1 && (
                  <div className="mx-1 h-6 w-px bg-gray-300" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* ─── Editable area ─── */}
          <div
            ref={editorRef}
            contentEditable={!loadingNotes && !savingNote}
            suppressContentEditableWarning
            onInput={updateCounts}
            onKeyUp={updateActiveCommands}
            onMouseUp={updateActiveCommands}
            onKeyDown={handleKeyDown}
            className="editor-content min-h-[420px] max-h-[600px] overflow-y-auto px-6 py-5 leading-relaxed text-gray-800 focus:outline-none"
            role="textbox"
            aria-multiline="true"
            aria-label="Rich text editor"
            aria-busy={loadingNotes || savingNote}
          />

          {/* ─── Footer ─── */}
          <div className="flex items-center justify-between gap-3 border-t border-gray-200 bg-gray-50/70 px-4 py-2 text-xs text-gray-500">
            <div className="flex flex-wrap items-center gap-3">
              <span>{wordCount} words</span>
              <span className="h-3 w-px bg-gray-300" />
              <span>{charCount} chars</span>
              {savedAt && (
                <>
                  <span className="h-3 w-px bg-gray-300" />
                  <span className="text-green-600">Saved at {savedAt}</span>
                </>
              )}
            </div>
            <Button
              type="button"
              onClick={() => void saveNote()}
              disabled={loadingNotes || savingNote || !noteTitle.trim()}
            >
              <Save aria-hidden="true" />
              {savingNote
                ? "Saving..."
                : selectedNoteId
                  ? "Save changes"
                  : "Save draft"}
            </Button>
          </div>
        </div>

        <section className="mt-6">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Saved notes</h2>
              <p className="mt-1 text-sm text-gray-500">
                Select a note to open it in the editor.
              </p>
            </div>
            {notes.length > 0 && (
              <div className="relative w-full sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  aria-label="Search saved notes"
                  placeholder="Search notes by title or content"
                  value={noteSearch}
                  onChange={(event) => setNoteSearch(event.target.value)}
                  className="pl-9"
                />
              </div>
            )}
          </div>
          {loadingNotes ? (
            <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-gray-500">
              Loading notes...
            </p>
          ) : filteredNotes.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  disabled={savingNote}
                  onClick={() => {
                    setSelectedNoteId(note.id);
                    setSavedAt(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/50 ${
                    selectedNoteId === note.id
                      ? "border-blue-400 bg-blue-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FileText
                      className="size-4 shrink-0 text-blue-600"
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium text-gray-900">
                      {note.title}
                    </span>
                  </span>
                  <span className="mt-2 block text-xs text-gray-500">
                    Updated {formatNoteDate(note.updatedAt)}
                  </span>
                </button>
              ))}
            </div>
          ) : notes.length ? (
            <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-gray-500">
              No saved notes match &quot;{noteSearch}&quot;.
            </p>
          ) : (
            <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-gray-500">
              No notes saved yet. Write a note above and select Save draft.
            </p>
          )}
        </section>
      </div>

      {/* ─── Link dialog ─── */}
      {showLinkDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setShowLinkDialog(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-gray-800 mb-3">
              Insert link
            </h3>
            <input
              autoFocus
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") insertLink();
                if (e.key === "Escape") setShowLinkDialog(false);
              }}
              placeholder="https://example.com"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowLinkDialog(false)}
                className="px-3 py-1.5 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={insertLink}
                className="px-3 py-1.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
              >
                Insert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Editor;
