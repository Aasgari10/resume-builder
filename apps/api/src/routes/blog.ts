// The site4site blog. Anyone reads the published posts; admins write, publish and remove them in the panel.
//   /api/blog              — published posts (blogRouter)
//   /api/admin/blog        — every post, drafts included (adminBlogRouter)

import { Router } from "express";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../db";
import { HttpError, asyncHandler, parseBody } from "../lib/http";
import { requireAdmin } from "../middleware/admin";
import { BLOG_SUBJECT } from "./templateComments";

/** Minutes to read a body, at about 130 words a minute (a calm pace for Persian text). */
const minutes = (body: string) => Math.max(1, Math.round(body.trim().split(/\s+/).length / 130));

/** An address from a title: Persian and Latin letters and digits, words joined by "-". */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[‌\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

const card = (p: { id: string; slug: string; title: string; summary: string; coverUrl: string | null; publishedAt: Date | null; body: string }) => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  summary: p.summary,
  coverUrl: p.coverUrl,
  publishedAt: p.publishedAt,
  minutes: minutes(p.body),
});

/* ───────────── Public ───────────── */

export const blogRouter = Router();

/** GET /api/blog — published posts, newest first. */
blogRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 100 });
    res.json({ posts: posts.map(card) });
  }),
);

/** GET /api/blog/:slug — one published post with its body, and up to three other posts. */
blogRouter.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const post = await prisma.blogPost.findFirst({ where: { slug: String(req.params.slug), published: true } });
    if (!post) throw new HttpError(404, "NOT_FOUND", "نوشته پیدا نشد");
    const more = await prisma.blogPost.findMany({ where: { published: true, id: { not: post.id } }, orderBy: { publishedAt: "desc" }, take: 3 });
    res.json({ post: { ...card(post), body: post.body }, more: more.map(card) });
  }),
);

/* ───────────── Admin ───────────── */

export const adminBlogRouter = Router();
adminBlogRouter.use(requireAdmin);

const postBody = z.object({
  title: z.string().trim().min(3, "عنوان را بنویسید").max(160),
  slug: z.string().trim().max(80).optional(),
  summary: z.string().trim().min(10, "خلاصه دست‌کم ۱۰ حرف باشد").max(400),
  body: z.string().trim().min(20, "متن نوشته کوتاه است").max(50_000),
  coverUrl: z.string().trim().max(500).nullable().optional(),
  published: z.boolean(),
});

/** GET /api/admin/blog — every post, latest change first. */
adminBlogRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, take: 500 });
    res.json({ posts });
  }),
);

function slugOf(body: z.infer<typeof postBody>) {
  const slug = slugify(body.slug || body.title);
  if (!slug) throw new HttpError(400, "BAD_SLUG", "نشانی نوشته را بنویسید");
  return slug;
}

async function saveOr409<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw new HttpError(409, "SLUG_TAKEN", "نوشته‌ی دیگری همین نشانی را دارد");
    throw e;
  }
}

/** POST /api/admin/blog — a new post (a draft unless published). */
adminBlogRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = parseBody(postBody, req.body);
    const post = await saveOr409(() =>
      prisma.blogPost.create({
        data: { title: body.title, slug: slugOf(body), summary: body.summary, body: body.body, coverUrl: body.coverUrl || null, published: body.published, publishedAt: body.published ? new Date() : null },
      }),
    );
    res.status(201).json({ post });
  }),
);

/** PUT /api/admin/blog/:id — saves a post; publishing it the first time stamps its date. */
adminBlogRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const body = parseBody(postBody, req.body);
    const old = await prisma.blogPost.findUnique({ where: { id: String(req.params.id) } });
    if (!old) throw new HttpError(404, "NOT_FOUND", "نوشته پیدا نشد");
    const post = await saveOr409(() =>
      prisma.blogPost.update({
        where: { id: old.id },
        data: {
          title: body.title,
          slug: slugOf(body),
          summary: body.summary,
          body: body.body,
          coverUrl: body.coverUrl || null,
          published: body.published,
          publishedAt: body.published ? (old.publishedAt ?? new Date()) : old.publishedAt,
        },
      }),
    );
    res.json({ post });
  }),
);

/** DELETE /api/admin/blog/:id — removes a post for good, with its comments. */
adminBlogRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    await prisma.$transaction([prisma.templateComment.deleteMany({ where: { templateId: BLOG_SUBJECT + id } }), prisma.blogPost.deleteMany({ where: { id } })]);
    res.json({ ok: true });
  }),
);
