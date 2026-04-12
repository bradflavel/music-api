import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { getAuthToken } from "./helpers";

// helpers to create the resources that songs depend on
async function createArtist(token: string) {
  const res = await request(app)
    .post("/api/artists")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Test Artist" });
  return res.body;
}

async function createAlbum(token: string, artistId: string) {
  const res = await request(app)
    .post("/api/albums")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Test Album", artistId });
  return res.body;
}

describe("Song endpoints", () => {
  describe("POST /api/songs", () => {
    it("should create a song", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);

      const res = await request(app)
        .post("/api/songs")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "So What", duration: 545, artistId: artist.id });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("So What");
      expect(res.body.duration).toBe(545);
      expect(res.body.artist.id).toBe(artist.id);
    });

    it("should create a song with album and genres", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      const album = await createAlbum(token, artist.id);
      const genre = await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Jazz" });

      const res = await request(app)
        .post("/api/songs")
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "So What",
          duration: 545,
          trackNumber: 1,
          artistId: artist.id,
          albumId: album.id,
          genreIds: [genre.body.id],
        });

      expect(res.status).toBe(201);
      expect(res.body.album.id).toBe(album.id);
      expect(res.body.genres).toHaveLength(1);
    });

    it("should return 400 for missing required fields", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .post("/api/songs")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Missing duration" });

      expect(res.status).toBe(400);
    });

    it("should return 401 without auth", async () => {
      const res = await request(app)
        .post("/api/songs")
        .send({ title: "So What", duration: 545 });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/songs", () => {
    it("should return paginated songs", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      await request(app).post("/api/songs").set("Authorization", `Bearer ${token}`).send({ title: "Song A", duration: 200, artistId: artist.id });
      await request(app).post("/api/songs").set("Authorization", `Bearer ${token}`).send({ title: "Song B", duration: 300, artistId: artist.id });

      const res = await request(app).get("/api/songs");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta.total).toBe(2);
    });

    it("should filter by artistId", async () => {
      const token = await getAuthToken();
      const artist1 = await createArtist(token);
      const artist2Res = await request(app)
        .post("/api/artists")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Other Artist" });

      await request(app).post("/api/songs").set("Authorization", `Bearer ${token}`).send({ title: "Song A", duration: 200, artistId: artist1.id });
      await request(app).post("/api/songs").set("Authorization", `Bearer ${token}`).send({ title: "Song B", duration: 300, artistId: artist2Res.body.id });

      const res = await request(app).get(`/api/songs?artistId=${artist1.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe("Song A");
    });
  });

  describe("GET /api/songs/:id", () => {
    it("should return a song with includes", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      const created = await request(app)
        .post("/api/songs")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "So What", duration: 545, artistId: artist.id });

      const res = await request(app).get(`/api/songs/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("artist");
      expect(res.body).toHaveProperty("album");
      expect(res.body).toHaveProperty("genres");
    });

    it("should return 404 for bad ID", async () => {
      const res = await request(app).get("/api/songs/00000000-0000-0000-0000-000000000000");
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/songs/:id", () => {
    it("should update a song", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      const created = await request(app)
        .post("/api/songs")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "So What", duration: 545, artistId: artist.id });

      const res = await request(app)
        .put(`/api/songs/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "So What (Live)" });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("So What (Live)");
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .put("/api/songs/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Nope" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/songs/:id", () => {
    it("should delete a song", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      const created = await request(app)
        .post("/api/songs")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "So What", duration: 545, artistId: artist.id });

      const res = await request(app)
        .delete(`/api/songs/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .delete("/api/songs/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });
});
