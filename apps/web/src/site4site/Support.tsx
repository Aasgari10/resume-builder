// Support: the rules of sending a ticket, then the customer's support desk: their tickets, a
// form for a new one and the conversation with the team. Signing in is needed to send a ticket; the
// admin can stop new tickets from the panel, and open ones carry on.

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { refreshNotes } from "../notify";
import { Link } from "react-router-dom";
import { ApiError, api, type SiteOrderSummary, type SupportInfo, type Ticket, type TicketSummary, type TicketTopic } from "../api";
import { useAuth } from "../auth";
import { OrderThread } from "../components/siteOrders";
import { TICKET_TOPIC, TICKET_TOPIC_EN, TicketPill } from "../components/tickets";
import { PageHead, UnitPage } from "./Shell";
import { unitByKey, unitPlate } from "./units";
import { useLang, type T } from "./lang";
import "./pages.css";

function rules(r: SupportInfo["rules"], tr: T, fa: (n: number) => string) {
  return [
    tr("Sign in to send a ticket; you read the answer right here and we let you know by SMS.", "برای ارسال تیکت وارد حساب کاربری شوید؛ پاسخ را همین‌جا می‌بینید و با پیامک خبرتان می‌کنیم."),
    tr("Keep each ticket to one subject. If it's about an order, choose the order in the form.", "هر تیکت درباره‌ی یک موضوع باشد. اگر درباره‌ی سفارش است، سفارشتان را در فرم انتخاب کنید."),
    tr(`You can have up to ${fa(r.maxOpen)} open tickets at once; close a ticket once it's solved.`, `هم‌زمان حداکثر ${fa(r.maxOpen)} تیکت باز می‌توانید داشته باشید؛ وقتی مشکل حل شد، تیکت را ببندید.`),
    tr(`Describe the problem in detail (at least ${fa(r.minText)} characters): what you did, what you saw, what you expected.`, `مشکل را با جزئیات بنویسید (دست‌کم ${fa(r.minText)} حرف): چه کردید، چه دیدید و انتظار چه داشتید.`),
    tr("Support is free for the months your package includes, counted from when the site goes live.", "پشتیبانی هر سایت تا یک ماه بعد از تحویل رایگان است."),
    tr("We answer tickets during working hours; support is not round the clock.", "به تیکت‌ها در ساعت‌های کاری پاسخ می‌دهیم؛ پشتیبانی شبانه‌روزی نیست."),
    tr("Never write a password, login code or bank card details in a ticket.", "رمز، کد ورود یا اطلاعات کارت بانکی را هرگز در تیکت ننویسید."),
  ];
}

export function Support() {
  const { t: tr, num: fa, date } = useLang();
  const u = unitByKey("support");
  const { user, loading } = useAuth();
  const [info, setInfo] = useState<SupportInfo | null>(null);
  useEffect(() => {
    api.support
      .info()
      .then(setInfo)
      .catch(() => setInfo({ ticketsEnabled: true, rules: { maxOpen: 3, minText: 10, maxText: 2000 } }));
  }, []);
  useEffect(() => {
    document.title = `${tr("Support", "پشتیبانی")} | site4site`;
  }, [tr]);

  return (
    <UnitPage current="support">
      <PageHead plate={unitPlate(u, tr, fa)} title={tr("Support", "پشتیبانی")} sub={tr("A question or a problem? Send a ticket; you'll see the answer right here.", "سؤال یا مشکلی دارید؟ تیکت بفرستید؛ جواب را همین‌جا می‌بینید.")} />

      <div className="sp-top">
        <div className="sp-rules ab-paper">
          <h2>{tr("Before you send a ticket", "شرایط ارسال تیکت")}</h2>
          <ol>{info && rules(info.rules, tr, fa).map((r) => <li key={r}>{r}</li>)}</ol>
        </div>
        <div className="sp-side">
          <div>
            <b>{tr("A question about an order?", "سؤال درباره‌ی سفارش؟")}</b>
            <p>{tr("Each order's messages are also in “My orders”.", "پیام‌های هر سفارش در «سفارش‌های من» هم هست.")}</p>
            <Link to="/account/orders" className="s4-btn ghost">
              {tr("My orders", "سفارش‌های من")}
            </Link>
          </div>
          <div>
            <b>{tr("Not ordered yet?", "هنوز سفارش نداده‌اید؟")}</b>
            <p>{tr("See the packages' prices on the pricing page.", "قیمت و زمان بسته‌ها را در تعرفه‌ها ببینید.")}</p>
            <Link to="/pricing" className="s4-btn ghost">
              {tr("Pricing", "تعرفه‌ها")}
            </Link>
          </div>
        </div>
      </div>

      <h2 className="s4-h2">{tr("Support desk", "میز پشتیبانی")}</h2>
      {loading || !info ? (
        <p className="sp-empty">…</p>
      ) : !user ? (
        <div className="sp-empty">
          <b>{tr("Sign in to send a ticket", "برای ارسال تیکت وارد حساب کاربری شوید")}</b>
          <p>{tr("With your mobile number and an SMS code, no password.", "با شماره‌ی موبایل و کد پیامکی، بدون رمز.")}</p>
          <Link to="/login" state={{ from: "/support" }} className="s4-btn main">
            {tr("Sign in", "ورود / ثبت‌نام")}
          </Link>
        </div>
      ) : (
        <Desk info={info} />
      )}
    </UnitPage>
  );
}

/** The signed-in customer's tickets, the new-ticket form and the open conversation (also in the dashboard). */
export function Desk({ info }: { info: SupportInfo }) {
  const { t: tr, num: fa, date } = useLang();
  const [tickets, setTickets] = useState<TicketSummary[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [open, setOpen] = useState<Ticket | null>(null);
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api.support
      .list()
      .then((r) => {
        setTickets(r.tickets);
        if (r.tickets.length === 0) setWriting(true);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : tr("Could not load", "خطا در بارگذاری")));
  }, []);
  useEffect(load, [load]);

  useEffect(() => {
    if (!openId) return setOpen(null);
    api.support
      .get(openId)
      .then((r) => {
        setOpen(r.ticket);
        refreshNotes();
        setTickets((list) => list?.map((t) => (t.id === openId ? { ...t, unreadByUser: false } : t)) ?? list);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : tr("Ticket not found", "تیکت پیدا نشد")));
  }, [openId]);

  const openCount = tickets?.filter((t) => t.status !== "CLOSED").length ?? 0;
  const canWrite = info.ticketsEnabled && openCount < info.rules.maxOpen;

  function changed(t: Ticket) {
    setOpen(t);
    setTickets((list) => list?.map((x) => (x.id === t.id ? { ...x, status: t.status, updatedAt: t.updatedAt } : x)) ?? list);
  }

  return (
    <div className="sp-desk">
      {!info.ticketsEnabled && <p className="sp-off">{tr("New tickets are paused for now; your open tickets carry on as before.", "ارسال تیکت تازه فعلاً بسته است؛ تیکت‌های باز شما مثل قبل کار می‌کنند.")}</p>}
      {error && <p className="sp-error">{error}</p>}
      <div className="sp-layout">
        <aside className="sp-list">
          <button
            type="button"
            className="s4-btn main"
            disabled={!canWrite}
            onClick={() => {
              setOpenId(null);
              setWriting(true);
            }}
          >
            {tr("+ New ticket", "+ تیکت تازه")}
          </button>
          {info.ticketsEnabled && openCount >= info.rules.maxOpen && <small className="sp-hint">{tr(`You have ${fa(info.rules.maxOpen)} open tickets; close one to send a new one.`, `${fa(info.rules.maxOpen)} تیکت باز دارید؛ برای تیکت تازه یکی را ببندید.`)}</small>}
          {tickets?.length === 0 && <small className="sp-hint">{tr("You haven't sent a ticket yet.", "هنوز تیکتی نفرستاده‌اید.")}</small>}
          <ul>
            {tickets?.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className={`sp-item ${t.id === openId ? "active" : ""}`}
                  onClick={() => {
                    setWriting(false);
                    setOpenId(t.id);
                  }}
                >
                  <span className="top">
                    <b>{t.subject}</b>
                    {t.unreadByUser && <i className="so-dot" aria-label={tr("New answer", "پاسخ تازه")} />}
                  </span>
                  <span className="meta">
                    <TicketPill status={t.status} />
                    <small>
                      {date(t.updatedAt)} · <span className="ltr">{t.code}</span>
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="sp-detail">
          {writing && canWrite ? (
            <NewTicket
              info={info}
              onDone={(t) => {
                setTickets((list) => [{ ...t, lastLine: t.messages[t.messages.length - 1] ?? null, lines: t.messages.length }, ...(list ?? [])]);
                setWriting(false);
                setOpenId(t.id);
              }}
            />
          ) : !open ? (
            <p className="sp-hint center sp-pick">{tr("Choose a ticket to open its conversation here.", "یک تیکت را انتخاب کنید تا گفتگویش این‌جا باز شود.")}</p>
          ) : (
            <div className="sp-ticket">
              <div className="sp-head">
                <div>
                  <h3>{open.subject}</h3>
                  <small>
                    {tr(TICKET_TOPIC_EN[open.topic], TICKET_TOPIC[open.topic])}
                    {open.orderCode && (
                      <>
                        {" "}
                        · {tr("Order", "سفارش")} <span className="ltr">{open.orderCode}</span>
                      </>
                    )}{" "}
                    · {tr("Code", "کد")} <span className="ltr">{open.code}</span> · {date(open.createdAt)}
                  </small>
                </div>
                <TicketPill status={open.status} />
              </div>
              <OrderThread
                lines={open.messages}
                me="customer"
                minLength={info.rules.minText}
                closed={open.status === "CLOSED" ? tr("This ticket is closed. For something new, send a new ticket.", "این تیکت بسته شده است. برای موضوع تازه، تیکت تازه بفرستید.") : undefined}
                onSend={async (text) => changed((await api.support.send(open.id, text)).ticket)}
              />
              {open.status !== "CLOSED" && (
                <button type="button" className="s4-btn ghost sp-close" onClick={async () => changed((await api.support.close(open.id)).ticket)}>
                  {tr("Solved, close the ticket", "مشکلم حل شد، تیکت را ببند")}
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function NewTicket({ info, onDone }: { info: SupportInfo; onDone: (t: Ticket) => void }) {
  const { t: tr, num: fa, date } = useLang();
  const [topic, setTopic] = useState<TicketTopic>("TECHNICAL");
  const [subject, setSubject] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [text, setText] = useState("");
  const [orders, setOrders] = useState<SiteOrderSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.siteOrders
      .list()
      .then((r) => setOrders(r.orders))
      .catch(() => setOrders([]));
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { ticket } = await api.support.create({ topic, subject, text, orderCode: topic === "ORDER" && orderCode ? orderCode : undefined });
      onDone(ticket);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : tr("The ticket was not sent", "تیکت فرستاده نشد"));
      setBusy(false);
    }
  }

  return (
    <form className="sp-form" onSubmit={submit}>
      <h3>{tr("New ticket", "تیکت تازه")}</h3>
      <label>
        <span>{tr("Topic", "موضوع")}</span>
        <select value={topic} onChange={(e) => setTopic(e.target.value as TicketTopic)}>
          {Object.entries(TICKET_TOPIC).map(([k, label]) => (
            <option key={k} value={k}>
              {tr(TICKET_TOPIC_EN[k as TicketTopic], label)}
            </option>
          ))}
        </select>
      </label>
      {topic === "ORDER" && (
        <label>
          <span>{tr("Which order?", "کدام سفارش؟")}</span>
          <select value={orderCode} onChange={(e) => setOrderCode(e.target.value)}>
            <option value="">{orders.length ? tr("Choose (optional)", "انتخاب کنید (اختیاری)") : tr("You have no orders", "سفارشی ثبت نکرده‌اید")}</option>
            {orders.map((o) => (
              <option key={o.id} value={o.code}>
                {o.business || o.title} · {o.code}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        <span>{tr("Subject", "عنوان")}</span>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} required minLength={3} maxLength={120} placeholder={tr("e.g. The management panel won't open", "مثلاً: پنل مدیریت باز نمی‌شود")} />
      </label>
      <label>
        <span>{tr("Details", "توضیح")}</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          rows={6}
          minLength={info.rules.minText}
          maxLength={info.rules.maxText}
          placeholder={tr("What did you do, what did you see, and what did you expect?", "چه کردید، چه دیدید و انتظار چه داشتید؟")}
        />
        <small>
          {fa(text.trim().length)} / {fa(info.rules.maxText)}
        </small>
      </label>
      {error && <p className="sp-error">{error}</p>}
      <button className="s4-btn main" disabled={busy || text.trim().length < info.rules.minText || subject.trim().length < 3}>
        {busy ? tr("Sending…", "در حال فرستادن…") : tr("Send ticket", "فرستادن تیکت")}
      </button>
    </form>
  );
}
