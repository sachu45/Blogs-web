import { z } from "zod";
import { mongoIdSchema } from "./common.validators.js";

const postBody = z.object({
  title: z.string().trim().min(3).max(160),
  excerpt: z.string().trim().max(240).optional(),
  content: z.string().trim().min(10).max(8000),
});

export const createPostSchema = z.object({ body: postBody });
export const updatePostSchema = z.object({ body: postBody.partial() });

export const listPostSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    search: z.string().trim().max(100).optional(),
    sort: z.enum(["newest", "oldest", "title"]).optional(),
  }),
});

export const slugParamSchema = z.object({
  params: z.object({ slug: z.string().trim().min(1).max(180) }),
});

export const postIdParamSchema = z.object({
  params: z.object({ id: mongoIdSchema }),
});

export const commentSchema = z.object({
  body: z.object({ body: z.string().trim().min(1).max(1200) }),
});

export const commentParamSchema = z.object({
  params: z.object({
    slug: z.string().trim().min(1).max(180),
    commentId: mongoIdSchema,
  }),
});