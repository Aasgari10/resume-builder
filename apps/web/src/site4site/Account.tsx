// The customer's own unit in the building (/account): a summary, their site orders and the conversation
// with the team, their support tickets, and their details. Admins also get the way to the admin panel.
//   /account            summary
//   /account/orders     orders (?open=<id> opens one)
//   /account/tickets    support tickets
//   /account/profile    name, email (the phone is the login)

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge, markSeen, noteTotal, refreshNotes, useNotes } from "../notify";
import { Link, NavLink, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ApiError, api, type SiteOrder, type SiteOrderStatus, type SiteOrderSummary, type SupportInfo, type TicketSummary } from "../api";
import { useAuth } from "../auth";
import { OrderThread, StatusPill, useStatusName } from "../components/siteOrders";
import { TicketPill } from "../components/tickets";
import { packageLabel } from "../packages";
import { PageHead, UnitPage } from "./Shell";
import { Desk } from "./Support";
import "./pages.css";

import { useLang } from "./lang";

type Section = "home" | "orders" | "tickets" | "profile";

const MENU: { key: Section; to: string; label: string; en: string; d: string }[] = [
  { key: "home", to: "/account", label: "داشبورد", en: "Dashboard", d: "M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6" },
  { key: "orders", to: "/account/orders", label: "سفارش‌های من", en: "My orders", d: "M4 6h16v12H4z M4 10h16 M8 14h4" },
  { key: "tickets", to: "/account/tickets", label: "تیکت‌های من", en: "My tickets", d: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z M14 5v14" },
  { key: "profile", to: "/account/profile", label: "اطلاعات من", en: "My details", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0" },
];

const TITLE: Record<Section, [string, string]> = { home: ["Dashboard", "داشبورد"], orders: ["My orders", "سفارش‌های من"], tickets: ["My tickets", "تیکت‌های من"], profile: ["My details", "اطلاعات من"] };

export function Account({ section }: { section: Section }) {
  const lang = useLang();
  const { t: tr, num: fa, date } = lang;
  const { user, loading, logout } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const notes = useNotes();
  const menuCount: Partial<Record<Section, number>> = { orders: notes?.orders ?? 0, tickets: notes?.tickets ?? 0 };
  useEffect(() => {
    document.title = `${tr(...TITLE[section])} | site4site`;
  }, [section, tr]);

  if (loading) return <UnitPage>{null}</UnitPage>;
  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  // Sign-up is finished only with a first and last name.
  if (!user.name?.trim()) return <Navigate to="/login" replace state={{ from: pathname + search }} />;

  return (
    <UnitPage>
      <PageHead plate={tr("Your unit", "واحد شما")} title={user.name ? tr(`Hi, ${user.name.trim().split(/\s+/)[0]}`, `سلام، ${user.name.trim().split(/\s+/)[0]}`) : tr("Dashboard", "داشبورد")} sub={tr("Your orders, tickets and details, all in one place.", "سفارش‌ها، تیکت‌ها و اطلاعات شما، همه در یک جا.")} />
      <div className="ac-layout">
        <nav className="ac-menu" aria-label={tr("Dashboard", "داشبورد")}>
          <div className="ac-me">
            <span className="ac-av" aria-hidden="true">
              {(user.name?.trim() || "؟").charAt(0)}
            </span>
            <div>
              <b>{user.name?.trim() || tr("site4site user", "کاربر site4site")}</b>
              <small className="ltr">{user.phone}</small>
            </div>
          </div>
          {MENU.map((m) => (
            <NavLink key={m.key} to={m.to} end className={m.key === section ? "on" : ""}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={m.d} />
              </svg>
              {tr(m.en, m.label)}
              <Badge n={menuCount[m.key] ?? 0} />
            </NavLink>
          ))}
          <span className="ac-sep" />
          {user.role === "ADMIN" && (
            <Link to="/admin" className="ac-admin">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4" />
              </svg>
              {tr("Admin panel", "پنل مدیریت")}
              <Badge n={notes?.admin ? noteTotal({ ...notes, orders: 0, tickets: 0, replies: [] }) : 0} />
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate("/", { replace: true });
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 4H5v16h5 M14 8l4 4-4 4 M8 12h10" />
            </svg>
            {tr("Sign out", "خروج")}
          </button>
        </nav>
        <section className="ac-body">
          {section === "home" && <Summary admin={user.role === "ADMIN"} />}
          {section === "orders" && <Orders />}
          {section === "tickets" && <Tickets />}
          {section === "profile" && <Profile />}
        </section>
      </div>
    </UnitPage>
  );
}

const ICON = {
  order: "M4 6h16v12H4z M4 10h16 M8 14h4",
  ticket: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z M14 5v14",
  news: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 20a2 2 0 0 0 4 0",
  templates: "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5",
  plus: "M12 5v14 M5 12h14",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
};

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Answers from the team to the reader's comments on templates and blog posts, until one is opened. */
function Replies() {
  const lang = useLang();
  const { t: tr, num: fa, date } = lang;
  const replies = useNotes()?.replies ?? [];
  if (replies.length === 0) return null;
  return (
    <section className="ac-replies" aria-label={tr("Answers to your comments", "پاسخ به نظرهای شما")}>
      <h2 className="ac-h">
        {tr("Answers to your comments", "پاسخ به نظرهای شما")} <Badge n={replies.length} />
      </h2>
      <ul>
        {replies.map((r) => (
          <li key={r.id}>
            <Link to={r.to} onClick={() => markSeen("replies")}>
              <span className="ic">
                <Glyph d={ICON.news} />
              </span>
              <span className="tx">
                <b>{r.title}</b>
                <small>«{r.text}»</small>
              </span>
              <em>{tr("See the answer →", "دیدن پاسخ ←")}</em>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" className="ac-replies-x" onClick={() => markSeen("replies")}>
        {tr("Mark all as seen", "همه را دیدم")}
      </button>
    </section>
  );
}

/** The road of an order, without "canceled". */
const STEPS: SiteOrderStatus[] = ["NEW", "CONFIRMED", "BUILDING", "PREVIEW", "DELIVERED"];

/** Counters, the order in progress with its steps, the latest news from orders and tickets, and shortcuts. */
function Summary({ admin }: { admin: boolean }) {
  const statusName = useStatusName();
  const lang = useLang();
  const { t: tr, num: fa, date } = lang;
  const [orders, setOrders] = useState<SiteOrderSummary[] | null>(null);
  const [tickets, setTickets] = useState<TicketSummary[] | null>(null);
  useEffect(() => {
    api.siteOrders.list().then((r) => setOrders(r.orders), () => setOrders([]));
    api.support.list().then((r) => setTickets(r.tickets), () => setTickets([]));
  }, []);
  if (!orders || !tickets) return <p className="sp-hint center">…</p>;

  const live = orders.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELED" && o.status !== "REFUNDED").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const openTickets = tickets.filter((t) => t.status !== "CLOSED").length;
  const news = orders.filter((o) => o.unreadByUser).length + tickets.filter((t) => t.unreadByUser).length;
  const feed = [
    ...orders.map((o) => ({ at: o.updatedAt, to: `/account/orders?open=${o.id}`, title: o.business || o.title, code: o.code, pill: <StatusPill status={o.status} />, unread: o.unreadByUser, kind: "order" as const })),
    ...tickets.map((t) => ({ at: t.updatedAt, to: `/account/tickets`, title: t.subject, code: t.code, pill: <TicketPill status={t.status} />, unread: t.unreadByUser, kind: "ticket" as const })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  const stats = [
    { to: "/account/orders", n: live.length, label: tr("Orders in progress", "سفارش در جریان"), hint: tr("Orders", "سفارش‌ها"), tone: "amber", d: ICON.order },
    { to: "/account/tickets", n: openTickets, label: tr("Open tickets", "تیکت باز"), hint: tr("Tickets", "تیکت‌ها"), tone: "teal", d: ICON.ticket },
    { to: orders.some((o) => o.unreadByUser) ? "/account/orders" : news ? "/account/tickets" : "/account", n: news, label: tr("New messages", "پیام تازه"), hint: news ? tr("Read", "خواندن") : tr("Nothing new", "خبری نیست"), tone: "pink", d: ICON.news },
  ];
  const current = live[0];
  const step = current ? STEPS.indexOf(current.status) : -1;

  return (
    <div className="ac-sum">
      <div className="ac-stats">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className={`ac-stat ${s.tone} ${s.tone === "pink" && s.n ? "lit" : ""}`}>
            <span className="ic">
              <Glyph d={s.d} />
            </span>
            <b>{fa(s.n)}</b>
            <small>{s.label}</small>
            <em>{s.hint} {tr("→", "←")}</em>
          </Link>
        ))}
      </div>

      {current && (
        <Link to={`/account/orders?open=${current.id}`} className="ac-track">
          <div className="ac-track-top">
            <div>
              <small>{tr("Order in progress", "سفارش در جریان")}</small>
              <b>{current.business || current.title}</b>
            </div>
            <span className="ltr">{current.code}</span>
          </div>
          <ol className="ac-steps" aria-label={tr("Order steps", "مرحله‌ی سفارش")}>
            {STEPS.map((s, k) => (
              <li key={s} className={k < step ? "done" : k === step ? "now" : ""} aria-current={k === step ? "step" : undefined}>
                <i />
                <span>{statusName(s)}</span>
              </li>
            ))}
          </ol>
        </Link>
      )}

      <Replies />

      <h2 className="ac-h">{tr("Latest activity", "آخرین اتفاق‌ها")}</h2>
      {feed.length === 0 ? (
        <div className="sp-empty">
          <b>{tr("No orders or tickets yet", "هنوز سفارش یا تیکتی ندارید")}</b>
          <p>{tr("Try a template and order it; you'll follow everything here.", "یک قالب را امتحان کنید و سفارش دهید؛ همه‌چیز این‌جا دیده می‌شود.")}</p>
          <Link to="/templates" className="s4-btn main">
            {tr("See templates", "دیدن قالب‌ها")}
          </Link>
        </div>
      ) : (
        <ul className="ac-feed">
          {feed.map((f) => (
            <li key={f.kind + f.code} className={f.kind}>
              <Link to={f.to}>
                <span className="ic">
                  <Glyph d={ICON[f.kind]} />
                </span>
                <span className="tx">
                  <b>
                    {f.title}
                    {f.unread && <i className="ac-new">{tr("New", "تازه")}</i>}
                  </b>
                  <small>
                    {f.kind === "order" ? tr("Order", "سفارش") : tr("Ticket", "تیکت")} · {date(f.at)} · <span className="ltr">{f.code}</span>
                  </small>
                </span>
                {f.pill}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h2 className="ac-h">{tr("Shortcuts", "میان‌برها")}</h2>
      <div className="ac-quick">
        <Link to="/templates" className="amber">
          <span className="ic">
            <Glyph d={ICON.templates} />
          </span>
          <b>{tr("See templates", "دیدن قالب‌ها")}</b>
          <small>{tr("Order a new site", "یک سایت تازه سفارش دهید")}</small>
        </Link>
        <Link to="/account/tickets" className="teal">
          <span className="ic">
            <Glyph d={ICON.plus} />
          </span>
          <b>{tr("New ticket", "تیکت تازه")}</b>
          <small>{tr("Ask a question or report a problem", "سؤال یا مشکل را بپرسید")}</small>
        </Link>
        {admin && (
          <Link to="/admin" className="pink">
            <span className="ic">
              <Glyph d={ICON.shield} />
            </span>
            <b>{tr("Admin panel", "پنل مدیریت")}</b>
            <small>{tr("Orders, tickets and users", "سفارش‌ها، تیکت‌ها و کاربران")}</small>
          </Link>
        )}
      </div>
    </div>
  );
}

/** The customer's site orders and the thread with the team. */
function Orders() {
  const lang = useLang();
  const { t: tr, num: fa, date } = lang;
  const [params, setParams] = useSearchParams();
  const openId = params.get("open");
  const [orders, setOrders] = useState<SiteOrderSummary[] | null>(null);
  const [open, setOpen] = useState<SiteOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api.siteOrders
      .list()
      .then((r) => setOrders(r.orders))
      .catch((e) => setError(e instanceof ApiError ? e.message : tr("Could not load", "خطا در بارگذاری")));
  }, []);
  useEffect(load, [load]);

  useEffect(() => {
    if (!openId) return setOpen(null);
    api.siteOrders
      .get(openId)
      .then((r) => {
        setOpen(r.order);
        refreshNotes();
        setOrders((list) => list?.map((o) => (o.id === openId ? { ...o, unreadByUser: false } : o)) ?? list);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : tr("Order not found", "سفارش پیدا نشد")));
  }, [openId]);

  if (error) return <p className="sp-error">{error}</p>;
  if (!orders) return <p className="sp-hint center">…</p>;
  if (orders.length === 0)
    return (
      <div className="sp-empty">
        <b>{tr("You haven't ordered yet", "هنوز سفارشی ثبت نکرده‌اید")}</b>
        <p>{tr("Open a template, make it your own and press “Place order”.", "یک قالب را باز کنید، به سلیقه‌ی خودتان تغییرش دهید و «ثبت سفارش» را بزنید.")}</p>
        <Link to="/templates" className="s4-btn main">
          {tr("See templates", "دیدن قالب‌ها")}
        </Link>
      </div>
    );

  return (
    <div className="sp-desk">
      <div className="sp-layout">
        <aside className="sp-list">
          <ul>
            {orders.map((o) => (
              <li key={o.id}>
                <button type="button" className={`sp-item ${o.id === openId ? "active" : ""}`} onClick={() => setParams({ open: o.id }, { replace: true })}>
                  <span className="top">
                    <b>{o.business || o.title}</b>
                    {o.unreadByUser && <i className="so-dot" aria-label={tr("New message", "پیام تازه")} />}
                  </span>
                  <span className="meta">
                    <StatusPill status={o.status} />
                    <small>
                      {date(o.createdAt)} · <span className="ltr">{o.code}</span>
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
        <section className="sp-detail">
          {!open ? (
            <p className="sp-hint center sp-pick">{tr("Choose an order to open its details and conversation here.", "یک سفارش را انتخاب کنید تا جزئیات و گفتگویش این‌جا باز شود.")}</p>
          ) : (
            <div className="sp-ticket">
              <div className="sp-head">
                <div>
                  <h3>{open.business || open.title}</h3>
                  <small>
                    {tr("Tracking code", "کد پیگیری")} <span className="ltr">{open.code}</span> · {date(open.createdAt)}
                  </small>
                  {open.tier && <small className="ac-tier">{tr("Package", "بسته")}: {packageLabel(open.tier, open.rush, lang)}</small>}
                </div>
                <StatusPill status={open.status} />
              </div>
              {open.note && <p className="ac-note">{open.note}</p>}
              {open.status === "PREVIEW" && <PreviewDecision order={open} onChange={setOpen} />}
              <OrderThread lines={open.messages} me="customer" onSend={async (text) => setOpen((await api.siteOrders.send(open.id, text)).order)} />
              {open.resumeId && (
                <Link to={`/resumes/${open.resumeId}`} className="s4-btn ghost sp-close">
                  {tr("See and edit the design", "دیدن و ویرایش طرح")}
                </Link>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/** The finished site before it is published: a link to see it, and the customer's answer (once). */
function PreviewDecision({ order, onChange }: { order: SiteOrder; onChange: (o: SiteOrder) => void }) {
  const lang = useLang();
  const { t: tr, num: fa, date } = lang;
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    try {
      onChange((await api.siteOrders.decide(order.id, approve, approve ? undefined : reason.trim() || undefined)).order);
      setAsking(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : tr("Not saved", "ثبت نشد"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ac-preview">
      <b>{tr("Your site is ready", "سایت شما آماده است")}</b>
      <p>{tr("See the whole site before it goes live. If you approve it, you pay the rest and it goes live; if you don't like it, we return your deposit.", "سایت کامل را قبل از انتشار ببینید. اگر تأیید کنید، باقی مبلغ را می‌پردازید و سایت منتشر می‌شود؛ اگر نپسندید، بیعانه را برمی‌گردانیم.")}</p>
      {order.previewUrl && (
        <a href={order.previewUrl} target="_blank" rel="noopener noreferrer" className="s4-btn main">
          {tr("See the finished site", "دیدن سایت آماده")}
        </a>
      )}
      {order.decision === "APPROVED" ? (
        <p className="ac-decided ok">{tr("You approved it. We'll be in touch to arrange the rest of the payment and the launch.", "تأیید کردید. برای پرداخت باقی مبلغ و انتشار سایت با شما هماهنگ می‌کنیم.")}</p>
      ) : order.decision === "REJECTED" ? (
        <p className="ac-decided no">{tr("Your refund request is in. We'll pay it back soon and let you know.", "درخواست بازگشت بیعانه ثبت شد. به‌زودی واریز می‌کنیم و خبر می‌دهیم.")}</p>
      ) : asking ? (
        <div className="ac-reject">
          <label>
            <span>{tr("What didn't you like? (optional)", "چه چیزی را نپسندیدید؟ (اختیاری)")}</span>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={1000} />
          </label>
          <div className="ac-decide">
            <button type="button" className="s4-btn ghost" disabled={busy} onClick={() => setAsking(false)}>
              {tr("Never mind", "منصرف شدم")}
            </button>
            <button type="button" className="s4-btn warn" disabled={busy} onClick={() => void decide(false)}>
              {tr("Refund my deposit", "بیعانه را برگردانید")}
            </button>
          </div>
        </div>
      ) : (
        <div className="ac-decide">
          <button type="button" className="s4-btn main" disabled={busy} onClick={() => void decide(true)}>
            {tr("I approve", "تأیید می‌کنم")}
          </button>
          <button type="button" className="s4-btn ghost" disabled={busy} onClick={() => setAsking(true)}>
            {tr("I don't like it", "نپسندیدم")}
          </button>
        </div>
      )}
      {error && <p className="sp-error">{error}</p>}
    </div>
  );
}

function Tickets() {
  const lang = useLang();
  const { t: tr, num: fa, date } = lang;
  const [info, setInfo] = useState<SupportInfo | null>(null);
  useEffect(() => {
    api.support.info().then(setInfo, () => setInfo({ ticketsEnabled: true, rules: { maxOpen: 3, minText: 10, maxText: 2000 } }));
  }, []);
  if (!info) return <p className="sp-hint center">…</p>;
  return (
    <>
      <p className="ac-lead">
        {tr("See the rules for tickets on the ", "شرایط ارسال تیکت را در ")}
        <Link to="/support">{tr("support page", "صفحه‌ی پشتیبانی")}</Link>
        {tr(".", " ببینید.")}
      </p>
      <Desk info={info} />
    </>
  );
}

function Profile() {
  const lang = useLang();
  const { t: tr, num: fa, date } = lang;
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      const r = await api.updateMe({ name: name.trim(), email: email.trim() });
      setUser(r.user);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tr("Not saved", "ذخیره نشد"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="sp-form ac-profile" onSubmit={save}>
      <label>
        <span>{tr("First and last name", "نام و نام خانوادگی")}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" required minLength={5} />
      </label>
      <label>
        <span>{tr("Mobile number", "شماره‌ی موبایل")}</span>
        <input value={user?.phone ?? ""} readOnly dir="ltr" className="ac-readonly" />
        <small>{tr("You sign in with this number, and text messages come to it.", "با این شماره وارد می‌شوید و پیامک‌ها به آن می‌آید.")}</small>
      </label>
      <label>
        <span>{tr("Email (optional)", "ایمیل (اختیاری)")}</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={120} dir="ltr" autoComplete="email" placeholder="name@example.com" />
      </label>
      {error && <p className="sp-error">{error}</p>}
      {done && <p className="ac-done">{tr("Saved.", "ذخیره شد.")}</p>}
      <button className="s4-btn main" disabled={busy}>
        {busy ? tr("Saving…", "در حال ذخیره…") : tr("Save", "ذخیره")}
      </button>
    </form>
  );
}
