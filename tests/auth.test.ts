import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("Auth endpoints", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "new@example.com", password: "password123" });

      expect(res.status).toBe(201);
      expect(res.body.user.email).toBe("new@example.com");
      expect(res.body).toHaveProperty("accessToken");
      expect(res.body).toHaveProperty("refreshToken");
      // password should never be in the response
      expect(res.body.user).not.toHaveProperty("password");
    });

    it("should return 409 for duplicate email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ email: "dupe@example.com", password: "password123" });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "dupe@example.com", password: "password123" });

      expect(res.status).toBe(409);
      expect(res.body.error).toBe("Email already in use");
    });

    it("should return 400 for invalid email", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "not-an-email", password: "password123" });

      expect(res.status).toBe(400);
    });

    it("should return 400 for short password", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "test@example.com", password: "short" });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login with valid credentials", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ email: "login@example.com", password: "password123" });

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "login@example.com", password: "password123" });

      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe("login@example.com");
      expect(res.body).toHaveProperty("accessToken");
      expect(res.body).toHaveProperty("refreshToken");
    });

    it("should return 401 for wrong password", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ email: "login2@example.com", password: "password123" });

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "login2@example.com", password: "wrongpassword" });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe("Invalid credentials");
    });

    it("should return 401 for non-existent email", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "nobody@example.com", password: "password123" });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe("Invalid credentials");
    });
  });

  describe("POST /api/auth/refresh", () => {
    it("should return new tokens with valid refresh token", async () => {
      const register = await request(app)
        .post("/api/auth/register")
        .send({ email: "refresh@example.com", password: "password123" });

      const res = await request(app)
        .post("/api/auth/refresh")
        .send({ refreshToken: register.body.refreshToken });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("accessToken");
      expect(res.body).toHaveProperty("refreshToken");
    });

    it("should return 401 for invalid refresh token", async () => {
      const res = await request(app)
        .post("/api/auth/refresh")
        .send({ refreshToken: "garbage-token" });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe("Invalid refresh token");
    });

    it("should return 400 for missing refresh token", async () => {
      const res = await request(app)
        .post("/api/auth/refresh")
        .send({});

      expect(res.status).toBe(400);
    });
  });
});
