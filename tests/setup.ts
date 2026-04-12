import { afterAll, afterEach } from "vitest";
import { prisma } from "../src/config/db";

// clean up between tests so they don't interfere with each other
// delete in order to respect foreign key constraints
afterEach(async () => {
  await prisma.song.deleteMany();
  await prisma.album.deleteMany();
  await prisma.artist.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
