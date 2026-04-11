import { z } from "zod";

export const createAlbumSchema = z.object({
  title: z.string().min(1, "Title is required"),
  releaseDate: z.string().optional(),
  coverImageUrl: z.string().url().optional(),
  artistId: z.string().uuid("Artist ID must be a valid UUID"),
});

// can't change which artist an album belongs to
export const updateAlbumSchema = createAlbumSchema
  .omit({ artistId: true })
  .partial();
