import express from "express";
import mongoose from "mongoose";
import auth from "../middleware/auth.js";
import Post from "../models/Post.js";

const router = express.Router();
const MAX_IMAGE_BYTES = 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function validateImage(image) {
  if (!image) return null;
  const match = image.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/);
  if (!match || !IMAGE_TYPES.includes(match[1])) {
    return "Image must be a JPG, PNG, WebP or GIF data URL.";
  }

  const size = Buffer.from(match[2], "base64").length;
  if (size > MAX_IMAGE_BYTES) {
    return "Image must be 1 MB or smaller.";
  }
  return null;
}

function parsePositiveInteger(value, fallback, maximum) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 1) return fallback;
  return Math.min(Math.floor(number), maximum);
}

function isValidPostId(id) {
  return mongoose.isValidObjectId(id);
}

router.get("/", async (req, res, next) => {
  try {
    const page = parsePositiveInteger(req.query.page, 1, 1000000);
    const limit = parsePositiveInteger(req.query.limit, 5, 20);
    const filter = req.query.promoted === "true" ? { isPromoted: true } : {};
    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit + 1)
      .lean();
    const hasMore = posts.length > limit;
    return res.json({ posts: posts.slice(0, limit), hasMore });
  } catch (error) {
    return next(error);
  }
});

router.post("/", auth, async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (body.text !== undefined && typeof body.text !== "string") {
      return res.status(400).json({ message: "Post text must be a string." });
    }
    if (body.image !== undefined && typeof body.image !== "string") {
      return res.status(400).json({ message: "Post image must be a string." });
    }
    if (body.isPromoted !== undefined && typeof body.isPromoted !== "boolean") {
      return res.status(400).json({ message: "Promotion status must be a boolean." });
    }

    const text = (body.text || "").trim();
    const image = body.image || "";
    if (!text && !image) {
      return res.status(400).json({ message: "Add text or an image." });
    }
    if (text.length > 5000) {
      return res.status(400).json({ message: "Post text is too long." });
    }
    const imageError = validateImage(image);
    if (imageError) {
      return res.status(400).json({ message: imageError });
    }

    const post = await Post.create({
      userId: req.user.id,
      username: req.user.username,
      text,
      image,
      isPromoted: body.isPromoted === true,
    });
    return res.status(201).json(post);
  } catch (error) {
    return next(error);
  }
});

router.post("/:id/like", auth, async (req, res, next) => {
  try {
    if (!isValidPostId(req.params.id)) {
      return res.status(404).json({ message: "Post not found." });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    const existing = post.likes.find((like) => like.userId.toString() === req.user.id);
    if (existing) {
      post.likes = post.likes.filter((like) => like.userId.toString() !== req.user.id);
    } else {
      post.likes.push({ userId: req.user.id, username: req.user.username });
    }
    await post.save();
    return res.json(post);
  } catch (error) {
    return next(error);
  }
});

router.post("/:id/comment", auth, async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (body.text !== undefined && typeof body.text !== "string") {
      return res.status(400).json({ message: "Comment text must be a string." });
    }
    const text = (body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Comment text is required." });
    if (text.length > 1000) return res.status(400).json({ message: "Comment is too long." });

    if (!isValidPostId(req.params.id)) {
      return res.status(404).json({ message: "Post not found." });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    post.comments.push({
      userId: req.user.id,
      username: req.user.username,
      text,
    });
    await post.save();
    return res.status(201).json(post);
  } catch (error) {
    return next(error);
  }
});

export default router;
