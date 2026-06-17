import { Router } from "express";
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getPost,
  listPosts,
  updatePost,
} from "../controllers/post.controller.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  commentParamSchema,
  commentSchema,
  createPostSchema,
  listPostSchema,
  postIdParamSchema,
  slugParamSchema,
  updatePostSchema,
} from "../validators/post.validators.js";

export const postRouter = Router();

postRouter.get("/", validate(listPostSchema), asyncHandler(listPosts));
postRouter.post("/", protect, validate(createPostSchema), asyncHandler(createPost));
postRouter.get("/:slug", validate(slugParamSchema), asyncHandler(getPost));
postRouter.patch("/:id", protect, validate(postIdParamSchema), validate(updatePostSchema), asyncHandler(updatePost));
postRouter.delete("/:id", protect, validate(postIdParamSchema), asyncHandler(deletePost));
postRouter.post("/:slug/comments", protect, validate(slugParamSchema), validate(commentSchema), asyncHandler(addComment));
postRouter.delete(
  "/:slug/comments/:commentId",
  protect,
  validate(commentParamSchema),
  asyncHandler(deleteComment)
);