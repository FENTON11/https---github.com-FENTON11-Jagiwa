import "server-only";

import { database } from "@/lib/auth";
import type {
  GameDocument,
  GameDto,
  GameSessionDocument,
  GameSessionDto,
  GamingDashboardData,
} from "./types";

export const gamesCollection =
  database.collection<GameDocument>("games");
export const gameSessionsCollection =
  database.collection<GameSessionDocument>("gameSessions");

let indexesPromise: Promise<void> | undefined;

export function ensureGamingIndexes() {
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      gamesCollection.createIndex(
        { organizationId: 1, normalizedName: 1 },
        { unique: true, name: "gaming_game_name_per_organization" },
      ),
      gamesCollection.createIndex(
        { organizationId: 1, name: 1 },
        { name: "gaming_games_by_name" },
      ),
      gameSessionsCollection.createIndex(
        { organizationId: 1, startedAt: -1 },
        { name: "gaming_sessions_by_start" },
      ),
    ])
      .then(() => undefined)
      .catch((error: unknown) => {
        indexesPromise = undefined;
        throw error;
      });
  }
  return indexesPromise;
}

export function toGameDto(game: GameDocument): GameDto {
  return {
    id: game._id.toHexString(),
    name: game.name,
    createdAt: game.createdAt.toISOString(),
  };
}

export function toGameSessionDto(
  session: GameSessionDocument,
): GameSessionDto {
  return {
    id: session._id.toHexString(),
    gameId: session.gameId,
    gameName: session.gameName,
    startedAt: session.startedAt.toISOString(),
    stoppedAt: session.stoppedAt.toISOString(),
    durationMinutes: Math.round(
      (session.stoppedAt.getTime() - session.startedAt.getTime()) / 60_000,
    ),
    recordedByName: session.recordedByName,
  };
}

export async function getGamingDashboardData(
  organizationId: string,
): Promise<GamingDashboardData> {
  await ensureGamingIndexes();
  const [games, sessions] = await Promise.all([
    gamesCollection
      .find({ organizationId })
      .sort({ name: 1 })
      .limit(1000)
      .toArray(),
    gameSessionsCollection
      .find({ organizationId })
      .sort({ startedAt: -1 })
      .limit(500)
      .toArray(),
  ]);
  return {
    games: games.map(toGameDto),
    sessions: sessions.map(toGameSessionDto),
  };
}
