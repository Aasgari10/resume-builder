// What is new for the signed-in user, for the badges on the menu, the dashboard and the admin panel.
//   GET  /api/notifications       — the customer's unread orders and tickets and unseen answers to their
//                                    comments; for an admin also what is new in the panel
//   POST /api/notifications/seen  — marks one kind as seen (comment answers, or an admin list)
// Orders and tickets keep their own unread flags, cleared when one is opened. The other kinds have no
// flag of their own: the time each reader last looked is kept in the Setting table ("seen:<user id>").

import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { SITE_TEMPLATES } from "@rb/templates";
import { prisma } from "../db";
import { HttpError, asyncHandler, parseBody } from "../lib/http";
import { currentUserId, requireAuth } from "../middleware/auth";
import { BLOG_SUBJECT } from "./templateComments";

const KINDS = ["replies", "comments", "users", "waitlist"] as const;
type Kind = (typeof KINDS)[number];
const ADMIN_KINDS: readonly Kind[] = ["comments", "users", "waitlist"];

/** Before the first look, only the last week counts as new, so a new admin is not shown the whole history. */
const FIRST_LOOK_MS = 7 * 24 * 60 * 60 * 1000;
/** Answers to the reader's comments listed at most. */
const MAX_REPLIES = 10;

const key = (userId: string) => `seen:${userId}`;

async function seenTimes(userId: string): Promise<Partial<Record<Kind, string>>> {
  const row = await prisma.setting.findUnique({ where: { key: key(userId) } });
  return (row?.value as Partial<Record<Kind, string>> | null) ?? {};
}

const since = (seen: Partial<Record<Kind, string>>, kind: Kind) => (seen[kind] ? new Date(seen[kind]!) : new Date(Date.now() - FIRST_LOOK_MS));

/** The page a comment's subject lives on, and its name. */
async function subjects(ids: string[]) {
  const postIds = ids.filter((id) => id.startsWith(BLOG_SUBJECT)).map((id) => id.slice(BLOG_SUBJECT.length));
  const posts = postIds.length ? await prisma.blogPost.findMany({ where: { id: { in: postIds } }, select: { id: true, slug: true, title: true } }) : [];
  return (id: string) => {
    if (id.startsWith(BLOG_SUBJECT)) {
      const post = posts.find((p) => p.id === id.slice(BLOG_SUBJECT.length));
      return post ? { title: post.title, to: `/blog/${post.slug}` } : null;
    }
    const template = SITE_TEMPLATES.find((t) => t.id === id);
    return template ? { title: `قالب ${template.name}`, to: "/templates" } : null;
  };
}

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const [user, seen] = await Promise.all([prisma.user.findUnique({ where: { id: userId }, select: { role: true } }), seenTimes(userId)]);
    const answered = { userId, deletedAt: null, repliedAt: { gt: since(seen, "replies") } } satisfies Prisma.TemplateCommentWhereInput;
    const [orders, tickets, replyRows] = await Promise.all([
      prisma.siteOrder.count({ where: { userId, unreadByUser: true } }),
      prisma.supportTicket.count({ where: { userId, unreadByUser: true } }),
      prisma.templateComment.findMany({ where: answered, orderBy: { repliedAt: "desc" }, take: MAX_REPLIES, select: { id: true, templateId: true, text: true, repliedAt: true } }),
    ]);
    const where = await subjects(replyRows.map((r) => r.templateId));
    const replies = replyRows.flatMap((r) => {
      const s = where(r.templateId);
      return s ? [{ id: r.id, text: r.text.slice(0, 80), at: r.repliedAt, ...s }] : [];
    });

    let admin = null;
    if (user?.role === "ADMIN") {
      const [siteOrders, adminTickets, comments, users, waitlist] = await Promise.all([
        prisma.siteOrder.count({ where: { unreadByAdmin: true } }),
        prisma.supportTicket.count({ where: { unreadByAdmin: true } }),
        prisma.templateComment.count({ where: { deletedAt: null, reply: null, createdAt: { gt: since(seen, "comments") } } }),
        prisma.user.count({ where: { createdAt: { gt: since(seen, "users") } } }),
        prisma.waitlistEntry.count({ where: { createdAt: { gt: since(seen, "waitlist") } } }),
      ]);
      admin = { siteOrders, tickets: adminTickets, comments, users, waitlist };
    }
    res.json({ orders, tickets, replies, admin });
  }),
);

const seenSchema = z.object({ kind: z.enum(KINDS) });

notificationsRouter.post(
  "/seen",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const { kind } = parseBody(seenSchema, req.body);
    if (ADMIN_KINDS.includes(kind)) {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
      if (user?.role !== "ADMIN") throw new HttpError(404, "NOT_FOUND", "مسیر پیدا نشد");
    }
    const value = { ...(await seenTimes(userId)), [kind]: new Date().toISOString() };
    await prisma.setting.upsert({ where: { key: key(userId) }, create: { key: key(userId), value }, update: { value } });
    res.json({ ok: true });
  }),
);
