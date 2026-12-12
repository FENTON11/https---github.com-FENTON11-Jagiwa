"use server";

import { ObjectId } from "mongodb";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/access";
import {
  editorNotesCollection,
  ensureEditorNoteIndexes,
  sanitizeNoteHtml,
  toEditorNoteDto,
  getEditorNotes,
} from "@/lib/editor/repository";
import type { EditorNoteDto } from "@/lib/editor/types";

const noteSchema = z.object({
  title: z.string().trim().min(1).max(120),
  contentHtml: z.string().max(100_000),
});

export type EditorNoteActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function listEditorNotesAction(): Promise<
  EditorNoteActionResult<EditorNoteDto[]>
> {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: "Sign in to view your notes." };
  }

  return {
    success: true,
    data: await getEditorNotes(session.user.id),
  };
}

export async function saveEditorNoteAction(
  noteIdInput: unknown,
  input: unknown,
): Promise<EditorNoteActionResult<EditorNoteDto>> {
  const parsed = noteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Enter a title up to 120 characters and keep the note under 100,000 characters.",
    };
  }

  let noteId: ObjectId | undefined;
  if (noteIdInput !== null && noteIdInput !== undefined) {
    if (typeof noteIdInput !== "string" || !ObjectId.isValid(noteIdInput)) {
      return { success: false, error: "Choose a valid note to update." };
    }
    noteId = new ObjectId(noteIdInput);
  }

  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: "Sign in to save your notes." };
  }

  const contentHtml = sanitizeNoteHtml(parsed.data.contentHtml);
  if (contentHtml.length > 100_000) {
    return {
      success: false,
      error: "The formatted note is too large to save.",
    };
  }

  await ensureEditorNoteIndexes();
  const now = new Date();
  if (noteId) {
    const update = await editorNotesCollection.updateOne(
      { _id: noteId, ownerId: session.user.id },
      {
        $set: {
          title: parsed.data.title,
          contentHtml,
          updatedAt: now,
        },
      },
    );
    if (!update.matchedCount) {
      return { success: false, error: "This note could not be found." };
    }
    const note = await editorNotesCollection.findOne({
      _id: noteId,
      ownerId: session.user.id,
    });
    if (!note) throw new Error("The updated note could not be loaded.");
    return { success: true, data: toEditorNoteDto(note) };
  }

  const note = {
    _id: new ObjectId(),
    ownerId: session.user.id,
    title: parsed.data.title,
    contentHtml,
    createdAt: now,
    updatedAt: now,
  };
  await editorNotesCollection.insertOne(note);
  return { success: true, data: toEditorNoteDto(note) };
}
