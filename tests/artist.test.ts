import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { getAuthToken } from "./helpers";

describe("Artist endpoints", () => {
  describe("POST /api/artists", () => {
    it("should create an artist", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .post("/api/artists")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Miles Davis", country: "US", bio: "Jazz legend" });

      expect(res.status).toBe(201);
      expect(res.body.name).toBe("Miles Davis");
      expect(res.body.country).toBe("US");
      expect(res.body).toHaveProperty("genres");
    });

    it("should create an artist with genre IDs", async () => {
      const token = await getAuthToken();
      const genre = await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Jazz" });

      const res = await request(app)
        .post("/api/artists")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Miles Davis", genreIds: [genre.body.id] });

      expect(res.status).toBe(201);
      expect(res.body.genres).toHaveLength(1);
      expect(res.body.genres[0].name).toBe("Jazz");
    });

    it("should return 400 for missing name", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .post("/api/artists")
        .set("Authorization", `Bearer ${token}`)
        .send({ country: "US" });

      expect(res.status).toBe(400);
    });

    it("should return 401 without auth", async () => {
      const res = await request(app)
        .post("/api/artists")
        .send({ name: "Miles Davis" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/artists", () => {
    it("should return paginated artists", async () => {
      const token = await getAuthToken();
      await request(app).post("/api/artists").set("Authorization", `Bearer ${token}`).send({ name: "Artist A" });
      await request(app).post("/api/artists").set("Authorization", `Bearer ${token}`).send({ name: "Artist B" });

      const res = await request(app).get("/api/artists");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta.total).toBe(2);
    });

    it("should filter by country", async () => {
      const token = await getAuthToken();
      await request(app).post("/api/artists").set("Authorization", `Bearer ${token}`).send({ name: "A", country: "US" });
      await request(app).post("/api/artists").set("Authorization", `Bearer ${token}`).send({ name: "B", country: "UK" });

      const res = await request(app).get("/api/artists?country=US");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].country).toBe("US");
    });
  });

  describe("GET /api/artists/:id", () => {
    it("should return an artist with includes", async () => {
      const token = await getAuthToken();
      const created = await request(app)
        .post("/api/artists")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Miles Davis" });

      const res = await request(app).get(`/api/artists/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("albums");
      expect(res.body).toHaveProperty("songs");
      expect(res.body).toHaveProperty("genres");
    });

    it("should return 404 for bad ID", async () => {
      const res = await request(app).get("/api/artists/00000000-0000-0000-0000-000000000000");
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/artists/:id", () => {
    it("should update an artist", async () => {
      const token = await getAuthToken();
      const created = await request(app)
        .post("/api/artists")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Miles Davis" });

      const res = await request(app)
        .put(`/api/artists/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ bio: "Updated bio" });

      expect(res.status).toBe(200);
      expect(res.body.bio).toBe("Updated bio");
      expect(res.body.name).toBe("Miles Davis");
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .put("/api/artists/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Nope" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/artists/:id", () => {
    it("should delete an artist", async () => {
      const token = await getAuthToken();
      const created = await request(app)
        .post("/api/artists")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Miles Davis" });

      const res = await request(app)
        .delete(`/api/artists/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .delete("/api/artists/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });
});
