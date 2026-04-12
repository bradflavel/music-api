import { z } from "zod";

export const createArtistSchema = z.object({
  name: z.string().min(1, "Name is required"),
  bio: z.string().optional(),
  country: z.string().optional(),
  imageUrl: z.string().url().optional(),
  genreIds: z.array(z.string().uuid()).optional(),
});

export const updateArtistSchema = createArtistSchema.partial();
