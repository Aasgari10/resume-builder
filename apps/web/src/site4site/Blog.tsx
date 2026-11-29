// Blog: the list of posts (/blog) and one post (/blog/:slug). Posts are written by an admin in
// the panel; their body is plain text: paragraphs split by blank lines, "## " starts a heading and "- "
// a list item.

import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, api, type BlogCard, type BlogPost } from "../api";
import { PageHead, UnitPage } from "./Shell";
import { unitByKey } from "./units";
import "./pages.css";

const fa = (n: number) => n.toLocaleString("fa-IR");
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fa-IR", { day: "numeric", month: "long", year: "numeric" }) : "");

export function BlogList() {
  const u = unitByKey("blog");
  const [posts, setPosts] = useState<BlogCard[] | null>(null);
  useEffect(() => {
    document.title = "بلاگ | site4site";
    api.blog.list().then((r) => setPosts(r.posts), () => setPosts([]));
  }, []);

  return (
    <UnitPage current="blog">
      <PageHead plate={u.plate} title="بلاگ" sub="درباره‌ی ساختن، راه انداختن و رشد سایت کسب‌وکار." />
      {!posts ? (
        <p className="sp-hint center">…</p>
      ) : posts.length === 0 ? (
        <div className="soon">
          <p>هنوز نوشته‌ای منتشر نشده است؛ به‌زودی اولین نوشته‌ها همین‌جا می‌آید.</p>
          <div className="acts">
            <Link to="/templates" className="s4-btn main">
              دیدن قالب‌ها
            </Link>
            <Link to="/" className="s4-btn ghost">
              بازگشت به ساختمان
            </Link>
          </div>
        </div>
      ) : (
        <div className="bl-grid">
          {posts.map((p, i) => (
            <Card key={p.slug} p={p} big={i === 0} />
          ))}
        </div>
      )}
    </UnitPage>
  );
}

function Card({ p, big }: { p: BlogCard; big?: boolean }) {
  return (
    <Link to={`/blog/${encodeURIComponent(p.slug)}`} className={`bl-card ${big ? "big" : ""}`}>
      <span className="bl-cover">{p.coverUrl ? <img src={p.coverUrl} alt="" loading="lazy" /> : <i aria-hidden="true">✎</i>}</span>
      <span className="bl-text">
        <small>
          {day(p.publishedAt)} · {fa(p.minutes)} دقیقه مطالعه
        </small>
        <b>{p.title}</b>
        <span>{p.summary}</span>
      </span>
    </Link>
  );
}

export function BlogPostPage() {
  const { slug = "" } = useParams();
  const [data, setData] = useState<{ post: BlogPost; more: BlogCard[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setData(null);
    setError(null);
    api.blog.get(slug).then(
      (r) => {
        setData(r);
        document.title = `${r.post.title} | بلاگ site4site`;
      },
      (e) => setError(e instanceof ApiError ? e.message : "نوشته بارگذاری نشد"),
    );
  }, [slug]);

  return (
    <UnitPage current="blog">
      {error ? (
        <div className="soon">
          <p>{error}</p>
          <div className="acts">
            <Link to="/blog" className="s4-btn main">
              همه‌ی نوشته‌ها
            </Link>
          </div>
        </div>
      ) : !data ? (
        <p className="sp-hint center">…</p>
      ) : (
        <article className="bl-post">
          <Link to="/blog" className="bl-back">
            ← همه‌ی نوشته‌ها
          </Link>
          <h1>{data.post.title}</h1>
          <p className="bl-meta">
            {day(data.post.publishedAt)} · {fa(data.post.minutes)} دقیقه مطالعه
          </p>
          {data.post.coverUrl && <img className="bl-hero" src={data.post.coverUrl} alt="" />}
          <div className="bl-body">{render(data.post.body)}</div>
          {data.more.length > 0 && (
            <>
              <h2 className="s4-h2">نوشته‌های دیگر</h2>
              <div className="bl-grid">
                {data.more.map((p) => (
                  <Card key={p.slug} p={p} />
                ))}
              </div>
            </>
          )}
        </article>
      )}
    </UnitPage>
  );
}

/** Plain text to blocks: blank lines split paragraphs, "## " makes a heading, lines starting "- " a list. */
export function render(body: string): ReactNode[] {
  return body
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((block, i) => {
      const t = block.trim();
      if (t.startsWith("## ")) return <h2 key={i}>{t.slice(3)}</h2>;
      const lines = t.split("\n");
      if (lines.every((l) => l.trim().startsWith("- ")))
        return (
          <ul key={i}>
            {lines.map((l, k) => (
              <li key={k}>{l.trim().slice(2)}</li>
            ))}
          </ul>
        );
      return <p key={i}>{t}</p>;
    });
}
