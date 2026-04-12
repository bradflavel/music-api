import request from "supertest";
import app from "../src/app";

// registers a fresh user and returns the access token
export async function getAuthToken(): Promise<string> {
  const email = `test-${Date.now()}@example.com`;
  const res = await request(app)
    .post("/api/auth/register")
    .send({ email, password: "password123" });

  return res.body.accessToken;
}
