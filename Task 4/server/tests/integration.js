import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { ROLES } from "../src/constants/roles.js";
import { User } from "../src/models/User.js";

const app = createApp();
let database;

beforeAll(async () => {
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());
}, 20 * 60 * 1000);

beforeEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  if (database) await database.stop();
});

describe("authentication and product administration", () => {
  it("registers a user and rotates the session cookie", async () => {
    const agent = request.agent(app);
    const registration = await agent.post("/api/v1/auth/register").send({
      name: "Demo User",
      email: "demo@example.com",
      password: "StrongPass1",
    });

    expect(registration.status).toBe(201);
    expect(registration.body.data.user.role).toBe(ROLES.USER);
    expect(registration.body.data.accessToken).toBeTruthy();
    expect(registration.headers["set-cookie"][0]).toContain("HttpOnly");

    const refresh = await agent.post("/api/v1/auth/refresh");
    expect(refresh.status).toBe(200);
    expect(refresh.body.data.accessToken).toBeTruthy();
  });

  it("allows an administrator to create, update, and delete a product", async () => {
    await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "StrongPass1",
      role: ROLES.ADMIN,
    });

    const login = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "admin@example.com", password: "StrongPass1" });
    const token = login.body.data.accessToken;

    const created = await request(app)
      .post("/api/v1/admin/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Integration Product",
        sku: "INT-001",
        description: "A detailed product used by the integration test.",
        shortDescription: "Integration test product.",
        category: "Testing",
        price: 2500,
        compareAtPrice: 3000,
        stock: 8,
        image: "https://example.com/product.jpg",
        featured: true,
        active: true,
      });

    expect(created.status).toBe(201);
    const product = created.body.data.product;

    const publicProduct = await request(app).get(`/api/v1/products/${product.slug}`);
    expect(publicProduct.status).toBe(200);

    const updated = await request(app)
      .patch(`/api/v1/admin/products/${product._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ stock: 3 });
    expect(updated.body.data.product.stock).toBe(3);

    const deleted = await request(app)
      .delete(`/api/v1/admin/products/${product._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleted.status).toBe(200);
  });

  it("allows a signed-in user to create posts and comments", async () => {
    const registration = await request(app).post("/api/v1/auth/register").send({
      name: "Blog Writer",
      email: "writer@example.com",
      password: "StrongPass1",
    });
    const token = registration.body.data.accessToken;

    const created = await request(app)
      .post("/api/v1/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "First Blog Post",
        excerpt: "A quick intro to the post.",
        content: "This is a complete blog post used by the integration test.",
      });

    expect(created.status).toBe(201);
    expect(created.body.data.post.slug).toBe("first-blog-post");

    const comment = await request(app)
      .post(`/api/v1/posts/${created.body.data.post.slug}/comments`)
      .set("Authorization", `Bearer ${token}`)
      .send({ body: "This is a useful comment." });

    expect(comment.status).toBe(201);
    expect(comment.body.data.post.comments).toHaveLength(1);

    const updated = await request(app)
      .patch(`/api/v1/posts/${created.body.data.post._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Updated Blog Post" });

    expect(updated.status).toBe(200);
    expect(updated.body.data.post.slug).toBe("updated-blog-post");

    const listed = await request(app).get("/api/v1/posts");
    expect(listed.body.data.posts).toHaveLength(1);

    const deleted = await request(app)
      .delete(`/api/v1/posts/${created.body.data.post._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleted.status).toBe(200);
  });
});