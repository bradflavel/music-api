import { z } from "zod";

export const createSongSchema = z.object({
  title: z.string().min(1, "Title is required"),
  duration: z.number().int().positive("Duration must be a positive number"),
  trackNumber: z.number().int().positive().optional(),
  artistId: z.string().uuid("Artist ID must be a valid UUID"),
  albumId: z.string().uuid().optional(),
  genreIds: z.array(z.string().uuid()).optional(),
});

// albumId can be null to disconnect a song from an album
export const updateSongSchema = z.object({
  title: z.string().min(1).optional(),
  duration: z.number().int().positive().optional(),
  trackNumber: z.number().int().positive().optional(),
  albumId: z.string().uuid().nullable().optional(),
  genreIds: z.array(z.string().uuid()).optional(),
});
