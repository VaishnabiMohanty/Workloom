import assert from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";

const BASE = process.env.TEST_API_URL || "http://localhost:5000";

describe("WorkLoom API smoke tests", () => {
  it("GET /api/health returns ok", async () => {
    const res = await request(BASE).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
  });

  it("GET /api/tasks rejects unauthenticated requests", async () => {
    const res = await request(BASE).get("/api/tasks");
    assert.ok([401, 403].includes(res.status), `Expected 401/403, got ${res.status}`);
  });

  it("POST /api/auth/login rejects invalid credentials", async () => {
    const res = await request(BASE)
      .post("/api/auth/login")
      .send({ email: "invalid@workloom.app", password: "wrongpassword" });
    assert.ok([400, 401].includes(res.status), `Expected 400/401, got ${res.status}`);
  });

  it("GET /api/overview rejects unauthenticated requests", async () => {
    const res = await request(BASE).get("/api/overview");
    assert.ok([401, 403].includes(res.status), `Expected 401/403, got ${res.status}`);
  });
});