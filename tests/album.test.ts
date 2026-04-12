import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { getAuthToken } from "./helpers";

// helper to create an artist (albums need one)
async function createArtist(token: string) {
  const res = await request(app)
    .post("/api/artists")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Test Artist" });
  return res.body;
}

describe("Album endpoints", () => {
  describe("POST /api/albums", () => {
    it("should create an album", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);

      const res = await request(app)
        .post("/api/albums")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Kind of Blue", artistId: artist.id });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("Kind of Blue");
      expect(res.body.artist.id).toBe(artist.id);
    });

    it("should return 400 for missing title", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);

      const res = await request(app)
        .post("/api/albums")
        .set("Authorization", `Bearer ${token}`)
        .send({ artistId: artist.id });

      expect(res.status).toBe(400);
    });

    it("should return 400 for missing artistId", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .post("/api/albums")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Kind of Blue" });

      expect(res.status).toBe(400);
    });

    it("should return 401 without auth", async () => {
      const res = await request(app)
        .post("/api/albums")
        .send({ title: "Kind of Blue" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/albums", () => {
    it("should return paginated albums", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      await request(app).post("/api/albums").set("Authorization", `Bearer ${token}`).send({ title: "Album A", artistId: artist.id });
      await request(app).post("/api/albums").set("Authorization", `Bearer ${token}`).send({ title: "Album B", artistId: artist.id });

      const res = await request(app).get("/api/albums");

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

      await request(app).post("/api/albums").set("Authorization", `Bearer ${token}`).send({ title: "Album A", artistId: artist1.id });
      await request(app).post("/api/albums").set("Authorization", `Bearer ${token}`).send({ title: "Album B", artistId: artist2Res.body.id });

      const res = await request(app).get(`/api/albums?artistId=${artist1.id}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe("Album A");
    });
  });

  describe("GET /api/albums/:id", () => {
    it("should return an album with includes", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      const created = await request(app)
        .post("/api/albums")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Kind of Blue", artistId: artist.id });

      const res = await request(app).get(`/api/albums/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("artist");
      expect(res.body).toHaveProperty("songs");
    });

    it("should return 404 for bad ID", async () => {
      const res = await request(app).get("/api/albums/00000000-0000-0000-0000-000000000000");
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/albums/:id", () => {
    it("should update an album", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      const created = await request(app)
        .post("/api/albums")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Kind of Blue", artistId: artist.id });

      const res = await request(app)
        .put(`/api/albums/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Kind of Blue (Remastered)" });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Kind of Blue (Remastered)");
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .put("/api/albums/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Nope" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/albums/:id", () => {
    it("should delete an album", async () => {
      const token = await getAuthToken();
      const artist = await createArtist(token);
      const created = await request(app)
        .post("/api/albums")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Kind of Blue", artistId: artist.id });

      const res = await request(app)
        .delete(`/api/albums/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .delete("/api/albums/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });
});
