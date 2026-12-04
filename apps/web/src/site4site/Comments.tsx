// Comments on a site template or a blog post (subject "blog:<id>"): newest first, each with likes and dislikes and the team's answer. Signed-in
// users write and vote; an admin answers or removes a comment right here.

import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ApiError, api, type TemplateComment } from "../api";
import { useAuth } from "../auth";

import { useLang } from "./lang";

export function Comments({ templateId, onCount, noun: given }: { templateId: string; onCount?: (n: number) => void; /** "template" / "post", in the page's language */ noun?: string }) {
  const { user } = useAuth();
  const { t, num: fa, date } = useLang();
  const noun = given ?? t("template", "قالب");
  const { pathname } = useLocation();
  const admin = user?.role === "ADMIN";
  const [list, setList] = useState<TemplateComment[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setList(null);
    api.comments.list(templateId).then(
      (r) => setList(r.comments),
      (e) => setError(e instanceof ApiError ? e.message : t("Comments could not be loaded", "نظرها بارگذاری نشد")),
    );
  }, [templateId, user]);

  const put = (c: TemplateComment) => setList((l) => l?.map((x) => (x.id === c.id ? c : x)) ?? l);

  async function write(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { comment } = await api.comments.write(templateId, text.trim());
      const next = [comment, ...(list ?? [])];
      setList(next);
      onCount?.(next.length);
      setText("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Your comment was not sent", "نظر فرستاده نشد"));
    } finally {
      setBusy(false);
    }
  }

  async function vote(c: TemplateComment, v: 1 | -1) {
    if (!user) return;
    try {
      put((await api.comments.vote(c.id, c.myVote === v ? 0 : v)).comment);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Not saved", "ثبت نشد"));
    }
  }

  return (
    <div className="cm">
      {user ? (
        <form className="cm-write" onSubmit={write}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} minLength={3} maxLength={1000} placeholder={t(`What do you think of this ${noun}?`, `نظرتان درباره‌ی این ${noun} چیست؟`)} aria-label={t("Your comment", "نظر شما")} />
          <button className="s4-btn main" disabled={busy || text.trim().length < 3}>
            {busy ? "…" : t("Post comment", "ثبت نظر")}
          </button>
        </form>
      ) : (
        <p className="cm-login">
          {t("To write a comment or like one,", "برای نوشتن نظر یا پسندیدن نظرها")}{" "}
          <Link to="/login" state={{ from: pathname }}>
            {t("sign in", "وارد شوید")}
          </Link>
          .
        </p>
      )}
      {error && <p className="sp-error">{error}</p>}

      {!list ? (
        <p className="sp-hint center">…</p>
      ) : list.length === 0 ? (
        <p className="sp-hint center">{t(`No comments on this ${noun} yet; be the first.`, `هنوز نظری برای این ${noun} نیست؛ اولین نفر باشید.`)}</p>
      ) : (
        <ul className="cm-list">
          {list.map((c) => (
            <li key={c.id}>
              <div className="cm-top">
                <b>{c.author}</b>
                <small>{date(c.createdAt)}</small>
              </div>
              <p className="cm-text" dir="auto">{c.text}</p>
              <div className="cm-votes">
                <button type="button" aria-pressed={c.myVote === 1} disabled={!user} onClick={() => void vote(c, 1)} aria-label={t("Like", "پسندیدم")} title={user ? t("Like", "پسندیدم") : t("Sign in to vote", "برای رأی دادن وارد شوید")}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 10v10H4V10z M7 10l4-7c1.5 0 2.5 1 2.2 2.6L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" />
                  </svg>
                  {fa(c.likes)}
                </button>
                <button type="button" aria-pressed={c.myVote === -1} disabled={!user} onClick={() => void vote(c, -1)} aria-label={t("Dislike", "نپسندیدم")} title={user ? t("Dislike", "نپسندیدم") : t("Sign in to vote", "برای رأی دادن وارد شوید")}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M17 14V4h3v10z M17 14l-4 7c-1.5 0-2.5-1-2.2-2.6l.6-3.4H5a2 2 0 0 1-2-2.3l1.2-7A2 2 0 0 1 6.2 4H17" />
                  </svg>
                  {fa(c.dislikes)}
                </button>
              </div>
              {c.reply && (
                <div className="cm-reply">
                  <b>{t("site4site's answer", "پاسخ site4site")}</b>
                  <p dir="auto">{c.reply}</p>
                </div>
              )}
              {admin && (
                <AdminTools
                  c={c}
                  onChange={put}
                  onRemoved={() => {
                    const next = list.filter((x) => x.id !== c.id);
                    setList(next);
                    onCount?.(next.length);
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** For admins: answer (or change the answer) and remove. */
function AdminTools({ c, onChange, onRemoved }: { c: TemplateComment; onChange: (c: TemplateComment) => void; onRemoved: () => void }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(c.reply ?? "");
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      onChange((await api.comments.reply(c.id, text.trim())).comment);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="cm-admin">
      {open ? (
        <form onSubmit={save}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} placeholder={t("site4site's answer (empty removes it)", "پاسخ site4site (خالی: پاسخ حذف می‌شود)")} aria-label={t("Answer", "پاسخ")} />
          <div>
            <button className="s4-btn main" disabled={busy}>
              {t("Save answer", "ثبت پاسخ")}
            </button>
            <button type="button" className="s4-btn ghost" onClick={() => setOpen(false)}>
              {t("Cancel", "انصراف")}
            </button>
          </div>
        </form>
      ) : (
        <div>
          <button type="button" className="cm-link" onClick={() => setOpen(true)}>
            {c.reply ? t("Edit answer", "ویرایش پاسخ") : t("Answer", "پاسخ دادن")}
          </button>
          <button
            type="button"
            className="cm-link danger"
            onClick={async () => {
              if (!window.confirm(t("Delete this comment?", "این نظر حذف شود؟"))) return;
              await api.comments.remove(c.id);
              onRemoved();
            }}
          >
            {t("Delete comment", "حذف نظر")}
          </button>
        </div>
      )}
    </div>
  );
}
