import "./env"; // must be first so .env is loaded before other modules read process.env
import express from "express";
import { SECTION_KEYS } from "@rb/schema";
import { TEMPLATES } from "@rb/templates";
import { prisma } from "./db";
import { env } from "./env";
import { HttpError, errorHandler } from "./lib/http";
import { loadSession } from "./middleware/auth";
import { adminRouter } from "./routes/admin";
import { notificationsRouter } from "./routes/notifications";
import { assistantRouter } from "./routes/assistant";
import { authRouter } from "./routes/auth";
import { ordersRouter } from "./routes/orders";
import { paymentsRouter } from "./routes/payments";
import { publicRouter } from "./routes/public";
import { shopRouter } from "./routes/shop";
import { siteFormsRouter } from "./routes/siteForms";
import { adminSiteOrdersRouter, siteOrdersRouter } from "./routes/siteOrders";
import { adminSupportRouter, supportInfoRouter, supportRouter } from "./routes/support";
import { adminTemplateCommentsRouter, templateCommentsRouter } from "./routes/templateComments";
import { adminBlogRouter, blogRouter } from "./routes/blog";
import { resumesRouter } from "./routes/resumes";
import { sitesRouter } from "./routes/sites";
import { templatesRouter } from "./routes/templates";
import { UPLOADS_PATH, uploadsRouter, uploadsStatic } from "./routes/uploads";
import { waitlistRouter } from "./routes/waitlist";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // behind a reverse proxy (Caddy/Nginx) in production

// Public sites first: they are served by host or by /s/<subdomain> and need no session.
app.use(shopRouter); // cart and order forms of published shops (before the JSON body parser)
app.use(siteFormsRouter); // booking, contact and newsletter forms of published sites
app.use(publicRouter);
app.use(UPLOADS_PATH, uploadsStatic);

app.use(express.json({ limit: "1mb" }));
app.use(loadSession);

/** GET /api/health — server and database status. */
app.get("/api/health", async (_req, res) => {
  let db: "ok" | "error" = "ok";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    db = "error";
  }
  res.json({ status: "ok", db, sections: SECTION_KEYS.length });
});

app.use("/api/auth", authRouter);
app.use("/api/resumes/:resumeId/site", sitesRouter);
app.use("/api/resumes", resumesRouter);
app.use("/api/templates", templatesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/site-orders", siteOrdersRouter);
app.use("/api/admin/site-orders", adminSiteOrdersRouter);
app.use("/api/support/tickets", supportRouter);
app.use("/api/support", supportInfoRouter);
app.use("/api/admin/support/tickets", adminSupportRouter);
app.use("/api/template-comments", templateCommentsRouter);
app.use("/api/admin/template-comments", adminTemplateCommentsRouter);
app.use("/api/blog", blogRouter);
app.use("/api/admin/blog", adminBlogRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/admin", adminRouter);
if (env.aiEnabled) app.use("/api/assistant", assistantRouter);
app.use("/api/uploads", uploadsRouter);
app.use("/api/waitlist", waitlistRouter);

// Unknown /api routes
app.use("/api", (_req, _res, next) => {
  next(new HttpError(404, "NOT_FOUND", "مسیر پیدا نشد"));
});

app.use(errorHandler);

/** Templates are defined in code but referenced by database rows; warn when the seed has not been run. */
async function checkTemplateRows() {
  try {
    const rows = await prisma.template.findMany({ select: { id: true } });
    const missing = Object.keys(TEMPLATES).filter((id) => !rows.some((r) => r.id === id));
    if (missing.length > 0) console.warn(`⚠️  Templates missing from the database: ${missing.join(", ")}. Run: npm run db:seed -w @rb/api`);
  } catch {
    console.warn("⚠️  Could not reach the database to check templates");
  }
}

app.listen(env.port, () => {
  void checkTemplateRows();
  console.log(`✅ API ready: http://localhost:${env.port}/api/health`);
  if (env.otpDevEcho) console.log("ℹ️  Dev mode: login codes are printed here and returned by the API");
  console.log(`💳 Payments: ${env.payment.provider}${env.payment.provider === "zarinpal" && env.payment.sandbox ? " (sandbox)" : ""}`);
  console.log(`🤖 AI assistant: ${env.aiEnabled ? (env.ai.provider === "openai" ? env.ai.model : env.ai.provider) : "off (AI_ENABLED is not true)"}`);
  if (env.rootDomain) console.log(`🌐 Sites: http://<subdomain>.${env.rootDomain}:${env.port}`);
});
