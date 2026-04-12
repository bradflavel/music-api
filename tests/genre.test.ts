import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { getAuthToken } from "./helpers";

describe("Genre endpoints", () => {
  describe("POST /api/genres", () => {
    it("should create a genre with valid data", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Rock" });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("id");
      expect(res.body.name).toBe("Rock");
    });

    it("should return 400 for missing name", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("errors");
    });

    it("should return 401 without auth token", async () => {
      const res = await request(app)
        .post("/api/genres")
        .send({ name: "Rock" });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/genres", () => {
    it("should return paginated genres", async () => {
      const token = await getAuthToken();
      await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Rock" });
      await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Jazz" });

      const res = await request(app).get("/api/genres");

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("data");
      expect(res.body).toHaveProperty("meta");
      expect(res.body.meta.total).toBe(2);
      expect(res.body.data).toHaveLength(2);
    });

    it("should respect limit param", async () => {
      const token = await getAuthToken();
      await request(app).post("/api/genres").set("Authorization", `Bearer ${token}`).send({ name: "Rock" });
      await request(app).post("/api/genres").set("Authorization", `Bearer ${token}`).send({ name: "Jazz" });

      const res = await request(app).get("/api/genres?limit=1");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.meta.totalPages).toBe(2);
    });
  });

  describe("GET /api/genres/:id", () => {
    it("should return a genre with related data", async () => {
      const token = await getAuthToken();
      const created = await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Rock" });

      const res = await request(app).get(`/api/genres/${created.body.id}`);

      expect(res.status).toBe(200);
      expect(res.body.name).toBe("Rock");
      expect(res.body).toHaveProperty("artists");
      expect(res.body).toHaveProperty("songs");
    });

    it("should return 404 for bad ID", async () => {
      const res = await request(app).get("/api/genres/00000000-0000-0000-0000-000000000000");

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Genre not found");
    });
  });

  describe("PUT /api/genres/:id", () => {
    it("should update a genre", async () => {
      const token = await getAuthToken();
      const created = await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Rock" });

      const res = await request(app)
        .put(`/api/genres/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Alternative Rock" });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe("Alternative Rock");
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .put("/api/genres/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Nope" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/genres/:id", () => {
    it("should delete a genre", async () => {
      const token = await getAuthToken();
      const created = await request(app)
        .post("/api/genres")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Rock" });

      const res = await request(app)
        .delete(`/api/genres/${created.body.id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it("should return 404 for bad ID", async () => {
      const token = await getAuthToken();
      const res = await request(app)
        .delete("/api/genres/00000000-0000-0000-0000-000000000000")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });
});
