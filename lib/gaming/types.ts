import type { ObjectId } from "mongodb";
import type { AccountType } from "@/typing";

export interface GameDocument {
  _id: ObjectId;
  organizationId: string;
  name: string;
  normalizedName: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GameDto {
  id: string;
  name: string;
  createdAt: string;
}

export interface GameSessionDocument {
  _id: ObjectId;
  organizationId: string;
  gameId: string;
  gameName: string;
  startedAt: Date;
  stoppedAt: Date;
  recordedById: string;
  recordedByName: string;
  createdAt: Date;
}

export interface GameSessionDto {
  id: string;
  gameId: string;
  gameName: string;
  startedAt: string;
  stoppedAt: string;
  durationMinutes: number;
  recordedByName: string;
}

export interface GamingAccess {
  organizationId: string;
  organizationName: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: AccountType;
  };
}

export interface GamingDashboardData {
  games: GameDto[];
  sessions: GameSessionDto[];
}
