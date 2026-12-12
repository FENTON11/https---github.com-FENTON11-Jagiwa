import type { ObjectId } from "mongodb";

export interface EditorNoteDocument {
  _id: ObjectId;
  ownerId: string;
  title: string;
  contentHtml: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EditorNoteDto {
  id: string;
  title: string;
  contentHtml: string;
  createdAt: string;
  updatedAt: string;
}
