import "server-only";

import sanitizeHtml from "sanitize-html";
import { database } from "@/lib/auth";
import type { EditorNoteDocument, EditorNoteDto } from "./types";

export const editorNotesCollection =
  database.collection<EditorNoteDocument>("editorNotes");

let indexesPromise: Promise<void> | undefined;

export function ensureEditorNoteIndexes() {
  if (!indexesPromise) {
    indexesPromise = editorNotesCollection
      .createIndex(
        { ownerId: 1, updatedAt: -1 },
        { name: "editor_notes_by_owner_and_updated" },
      )
      .then(() => undefined)
      .catch((error: unknown) => {
        indexesPromise = undefined;
        throw error;
      });
  }
  return indexesPromise;
}

export function sanitizeNoteHtml(value: string) {
  return sanitizeHtml(value, {
    allowedTags: [
      "a",
      "blockquote",
      "br",
      "code",
      "del",
      "em",
      "h1",
      "h2",
      "h3",
      "hr",
      "img",
      "li",
      "ol",
      "p",
      "pre",
      "s",
      "strong",
      "u",
      "ul",
    ],
    allowedAttributes: {
      a: ["href", "title", "target"],
      img: ["src", "alt", "title", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    transformTags: {
      a: sanitizeHtml.simpleTransform(
        "a",
        { rel: "noopener noreferrer" },
        true,
      ),
    },
  });
}

export function toEditorNoteDto(note: EditorNoteDocument): EditorNoteDto {
  return {
    id: note._id.toHexString(),
    title: note.title,
    contentHtml: sanitizeNoteHtml(note.contentHtml),
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };
}

export async function getEditorNotes(ownerId: string) {
  await ensureEditorNoteIndexes();
  const notes = await editorNotesCollection
    .find({ ownerId })
    .sort({ updatedAt: -1 })
    .toArray();
  return notes.map(toEditorNoteDto);
}
