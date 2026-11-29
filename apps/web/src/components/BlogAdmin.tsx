// Admin tab: the blog. A list of posts (drafts and published) and a form to write or change one; the
// body is plain text (blank line: new paragraph, "## ": heading, "- ": list item).

import { useEffect, useState, type FormEvent } from "react";
import { ApiError, api, type AdminBlogPost, type BlogInput } from "../api";
import { formatDate } from "../format";

const EMPTY: BlogInput = { title: "", slug: "", summary: "", body: "", coverUrl: null, published: false };

export function BlogAdmin() {
  const [posts, setPosts] = useState<AdminBlogPost[] | null>(null);
  const [editing, setEditing] = useState<AdminBlogPost | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.blog.adminList().then(
      (r) => setPosts(r.posts),
      (e) => setError(e instanceof ApiError ? e.message : "خطا در بارگذاری"),
    );
  }, []);

  function saved(p: AdminBlogPost) {
    setPosts((l) => [p, ...(l ?? []).filter((x) => x.id !== p.id)]);
    setEditing(null);
  }

  if (editing) return <Editor post={editing === "new" ? null : editing} onSaved={saved} onCancel={() => setEditing(null)} />;

  return (
    <div className="card stack">
      <div className="row gap wrap">
        <button className="btn" onClick={() => setEditing("new")}>
          + نوشته‌ی تازه
        </button>
        <a href="/blog" target="_blank" rel="noopener" className="muted small">
          دیدن بلاگ
        </a>
      </div>
      {error && <p className="error">{error}</p>}
      {posts?.length === 0 && <p className="muted center">هنوز نوشته‌ای نیست.</p>}
      {posts && posts.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                {["عنوان", "نشانی", "وضعیت", "آخرین تغییر", ""].map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <td>{p.title}</td>
                  <td className="ltr small">{p.slug}</td>
                  <td>{p.published ? <span className="status-pill ok">منتشرشده</span> : <span className="status-pill wait">پیش‌نویس</span>}</td>
                  <td>{formatDate(p.updatedAt)}</td>
                  <td className="row gap">
                    <button className="btn ghost small" onClick={() => setEditing(p)}>
                      ویرایش
                    </button>
                    <button
                      className="btn ghost danger small"
                      onClick={async () => {
                        if (!window.confirm(`«${p.title}» برای همیشه حذف شود؟`)) return;
                        await api.blog.remove(p.id);
                        setPosts((l) => l?.filter((x) => x.id !== p.id) ?? l);
                      }}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Editor({ post, onSaved, onCancel }: { post: AdminBlogPost | null; onSaved: (p: AdminBlogPost) => void; onCancel: () => void }) {
  const [f, setF] = useState<BlogInput>(post ? { title: post.title, slug: post.slug, summary: post.summary, body: post.body, coverUrl: post.coverUrl, published: post.published } : EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<BlogInput>) => setF((x) => ({ ...x, ...patch }));

  async function cover(file: File | undefined) {
    if (!file) return;
    const dataUrl = await new Promise<string>((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result));
      r.onerror = () => no(r.error);
      r.readAsDataURL(file);
    });
    try {
      set({ coverUrl: (await api.uploadImage(dataUrl)).url });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "عکس بارگذاری نشد");
    }
  }

  async function save(e: FormEvent, published: boolean) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { ...f, published, slug: f.slug || undefined };
      const { post: p } = post ? await api.blog.save(post.id, body) : await api.blog.create(body);
      onSaved(p);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "ذخیره نشد");
      setBusy(false);
    }
  }

  return (
    <form className="card stack" onSubmit={(e) => save(e, f.published)}>
      <h2>{post ? "ویرایش نوشته" : "نوشته‌ی تازه"}</h2>
      <label className="field">
        <span>عنوان</span>
        <input value={f.title} onChange={(e) => set({ title: e.target.value })} required minLength={3} maxLength={160} />
      </label>
      <label className="field">
        <span>نشانی (خالی: از روی عنوان ساخته می‌شود)</span>
        <input value={f.slug ?? ""} onChange={(e) => set({ slug: e.target.value })} maxLength={80} placeholder="مثلاً: چطور-قالب-انتخاب-کنیم" />
      </label>
      <label className="field">
        <span>خلاصه (روی کارت نوشته در فهرست)</span>
        <textarea value={f.summary} onChange={(e) => set({ summary: e.target.value })} rows={2} required minLength={10} maxLength={400} />
      </label>
      <div className="field">
        <span>عکس بالای نوشته (اختیاری)</span>
        <div className="row gap wrap">
          <input type="file" accept="image/*" onChange={(e) => void cover(e.target.files?.[0])} />
          {f.coverUrl && (
            <>
              <img src={f.coverUrl} alt="" style={{ height: 56, borderRadius: 6 }} />
              <button type="button" className="btn ghost small" onClick={() => set({ coverUrl: null })}>
                برداشتن عکس
              </button>
            </>
          )}
        </div>
      </div>
      <label className="field">
        <span>متن نوشته — بین پاراگراف‌ها یک خط خالی؛ «## » اول خط: تیتر؛ «- » اول خط: فهرست</span>
        <textarea value={f.body} onChange={(e) => set({ body: e.target.value })} rows={16} required minLength={20} />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="row gap wrap">
        <button type="button" className="btn" disabled={busy} onClick={(e) => void save(e as unknown as FormEvent, true)}>
          {post?.published ? "ذخیره (منتشرشده)" : "انتشار"}
        </button>
        <button type="button" className="btn ghost" disabled={busy} onClick={(e) => void save(e as unknown as FormEvent, false)}>
          {post?.published ? "برگرداندن به پیش‌نویس" : "ذخیره‌ی پیش‌نویس"}
        </button>
        <button type="button" className="btn ghost" onClick={onCancel}>
          انصراف
        </button>
      </div>
    </form>
  );
}
