"use server";

import { MongoServerError, ObjectId } from "mongodb";
import { z } from "zod";
import { getGamingAccess } from "@/lib/gaming/access";
import {
  ensureGamingIndexes,
  gameSessionsCollection,
  gamesCollection,
  toGameDto,
  toGameSessionDto,
} from "@/lib/gaming/repository";
import type { GameDto, GameSessionDto } from "@/lib/gaming/types";

const gameSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

const gameSessionSchema = z.object({
  gameId: z.string().refine(ObjectId.isValid),
  startedAt: z.string().datetime(),
  stoppedAt: z.string().datetime(),
});

export type GamingActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function createGameAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<GamingActionResult<GameDto>> {
  const parsed = gameSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Enter a game name between 2 and 80 characters." };
  }

  const access = await getGamingAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot manage games for this organization." };
  }

  await ensureGamingIndexes();
  const now = new Date();
  const game = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    name: parsed.data.name,
    normalizedName: parsed.data.name.toLowerCase(),
    createdById: access.user.id,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await gamesCollection.insertOne(game);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return {
        success: false,
        error: "A game with that name already exists in this organization.",
      };
    }
    throw error;
  }
  return { success: true, data: toGameDto(game) };
}

export async function createGameSessionAction(
  input: unknown,
  requestedOrganizationId?: string,
): Promise<GamingActionResult<GameSessionDto>> {
  const parsed = gameSessionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Choose a game and enter valid start and stop times.",
    };
  }

  const startedAt = new Date(parsed.data.startedAt);
  const stoppedAt = new Date(parsed.data.stoppedAt);
  if (stoppedAt <= startedAt) {
    return {
      success: false,
      error: "The stop time must be later than the start time.",
    };
  }

  const access = await getGamingAccess(requestedOrganizationId);
  if (!access) {
    return { success: false, error: "You cannot record sessions for this organization." };
  }

  await ensureGamingIndexes();
  const game = await gamesCollection.findOne({
    _id: new ObjectId(parsed.data.gameId),
    organizationId: access.organizationId,
  });
  if (!game) {
    return { success: false, error: "The selected game could not be found." };
  }

  const session = {
    _id: new ObjectId(),
    organizationId: access.organizationId,
    gameId: game._id.toHexString(),
    gameName: game.name,
    startedAt,
    stoppedAt,
    recordedById: access.user.id,
    recordedByName: access.user.name,
    createdAt: new Date(),
  };
  await gameSessionsCollection.insertOne(session);
  return { success: true, data: toGameSessionDto(session) };
}
