import { ROLES } from "../constants/roles.js";
import { Post } from "../models/Post.js";
import { writeAuditLog } from "../services/audit.service.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { getPagination, paginationMeta } from "../utils/pagination.js";
import { createSlug } from "../utils/slug.js";

const sortMap = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  title: { title: 1 },
};

const sameId = (left, right) => left?.toString() === right?.toString();

const canManagePost = (post, user) =>
  sameId(post.author?._id || post.author, user.id) || user.role === ROLES.ADMIN;

const uniqueSlug = async (title, ignoredId) => {
  const base = createSlug(title);
  let slug = base;
  let suffix = 1;
  while (await Post.exists({ slug, ...(ignoredId ? { _id: { $ne: ignoredId } } : {}) })) {
    slug = `${base}-${suffix++}`;
  }
  return slug;
};

const populatePost = (query) =>
  query.populate("author", "name email").populate("comments.author", "name");

export const listPosts = async (req, res) => {
  const query = req.validatedQuery || {};
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.search) filter.$text = { $search: query.search };

  const [posts, total] = await Promise.all([
    populatePost(Post.find(filter))
      .sort(sortMap[query.sort] || sortMap.newest)
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter),
  ]);

  return sendSuccess(res, { posts }, 200, paginationMeta({ page, limit, total }));
};

export const getPost = async (req, res) => {
  const post = await populatePost(Post.findOne({ slug: req.params.slug }));
  if (!post) throw new AppError("Post not found", 404, "POST_NOT_FOUND");
  return sendSuccess(res, { post });
};

export const createPost = async (req, res) => {
  const post = await Post.create({
    ...req.body,
    slug: await uniqueSlug(req.body.title),
    author: req.user.id,
  });
  await post.populate("author", "name email");
  await writeAuditLog({ req, action: "post.create", entity: "Post", entityId: post.id });
  return sendSuccess(res, { post }, 201);
};

export const updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError("Post not found", 404, "POST_NOT_FOUND");
  if (!canManagePost(post, req.user)) throw new AppError("You can only edit your own posts", 403, "FORBIDDEN");

  if (req.body.title) post.slug = await uniqueSlug(req.body.title, post.id);
  Object.assign(post, req.body);
  await post.save();
  const updated = await populatePost(Post.findById(post.id));
  await writeAuditLog({ req, action: "post.update", entity: "Post", entityId: post.id });
  return sendSuccess(res, { post: updated });
};

export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError("Post not found", 404, "POST_NOT_FOUND");
  if (!canManagePost(post, req.user)) throw new AppError("You can only delete your own posts", 403, "FORBIDDEN");

  await post.deleteOne();
  await writeAuditLog({ req, action: "post.delete", entity: "Post", entityId: post.id });
  return sendSuccess(res, { message: "Post deleted" });
};

export const addComment = async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug });
  if (!post) throw new AppError("Post not found", 404, "POST_NOT_FOUND");

  post.comments.push({ body: req.body.body, author: req.user.id });
  await post.save();
  const updated = await populatePost(Post.findById(post.id));
  return sendSuccess(res, { post: updated }, 201);
};

export const deleteComment = async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug });
  if (!post) throw new AppError("Post not found", 404, "POST_NOT_FOUND");

  const comment = post.comments.id(req.params.commentId);
  if (!comment) throw new AppError("Comment not found", 404, "COMMENT_NOT_FOUND");
  const canDelete = sameId(comment.author, req.user.id) || canManagePost(post, req.user);
  if (!canDelete) throw new AppError("You can only delete your own comments", 403, "FORBIDDEN");

  comment.deleteOne();
  await post.save();
  const updated = await populatePost(Post.findById(post.id));
  return sendSuccess(res, { post: updated });
};