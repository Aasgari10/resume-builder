// Blog: the list of posts (/blog) and one post (/blog/:slug). Posts are written by an admin in the panel;
// their body is plain text: paragraphs split by blank lines, "## " or "### " starts a heading, "> " a quote,
// and lines starting "- " or "1. " make a list. Each post takes comments (subject "blog:<post id>").

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, api, type BlogCard, type BlogPost } from "../api";
import { usePageMeta } from "../lib/meta";
import { Comments } from "./Comments";
import { PageHead, UnitPage } from "./Shell";
import { unitByKey } from "./units";
import "./pages.css";

const fa = (n: number) => n.toLocaleString("fa-IR");
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fa-IR", { day: "numeric", month: "long", year: "numeric" }) : "");
const subject = (p: { id: string }) => `blog:${p.id}`;

/** Colours for posts without a picture, picked by the post's address so a post keeps its colour. */
const PALETTES = [
  ["#f4be6a", "#b5533c"],
  ["#7fe7e1", "#3c5bb5"],
  ["#ff9ec4", "#6b3cb5"],
  ["#c4b5fd", "#2f3f8f"],
  ["#9be38f", "#2a7a6b"],
];
function paletteOf(key: string) {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTES[h % PALETTES.length]!;
}

/** The post's picture, or a coloured cover with the title's first letter. */
function Cover({ p, eager }: { p: BlogCard; eager?: boolean }) {
  if (p.coverUrl) return <img src={p.coverUrl} alt="" loading={eager ? "eager" : "lazy"} />;
  const [a, b] = paletteOf(p.slug);
  return (
    <span className="bl-art" style={{ background: `radial-gradient(120% 90% at 85% 10%, ${a}, transparent 60%), linear-gradient(135deg, ${b}, #1b1730)` }} aria-hidden="true">
      <b>{p.title.trim().charAt(0)}</b>
    </span>
  );
}

function Meta({ p, comments }: { p: BlogCard; comments?: number }) {
  return (
    <span className="bl-meta">
      <span>{day(p.publishedAt)}</span>
      <span>{fa(p.minutes)} دقیقه مطالعه</span>
      {comments ? <span>{fa(comments)} نظر</span> : null}
    </span>
  );
}

export function BlogList() {
  const u = unitByKey("blog");
  const [posts, setPosts] = useState<BlogCard[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [q, setQ] = useState("");
  usePageMeta({ title: "بلاگ | site4site", description: "درباره‌ی ساختن، راه انداختن و رشد سایت کسب‌وکار؛ راهنماهای کوتاه و کاربردی از تیم site4site." });
  useEffect(() => {
    api.blog.list().then((r) => setPosts(r.posts), () => setPosts([]));
    api.comments.counts().then((r) => setCounts(r.counts), () => {});
  }, []);

  const query = q.trim();
  const shown = useMemo(() => (posts ?? []).filter((p) => !query || `${p.title} ${p.summary}`.includes(query)), [posts, query]);
  const [lead, ...rest] = query ? [undefined, ...shown] : shown;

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
        <>
          <div className="bl-tools">
            <label className="bl-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M16 16l4.5 4.5" />
              </svg>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در نوشته‌ها" aria-label="جستجو در نوشته‌ها" />
            </label>
            <span>{fa(shown.length)} نوشته</span>
          </div>

          {lead && (
            <Link to={`/blog/${encodeURIComponent(lead.slug)}`} className="bl-lead">
              <span className="bl-lead-cover">
                <Cover p={lead} eager />
              </span>
              <span className="bl-lead-text">
                <span className="bl-badge">تازه‌ترین نوشته</span>
                <b>{lead.title}</b>
                <span className="bl-sum">{lead.summary}</span>
                <Meta p={lead} comments={counts[subject(lead)]} />
                <span className="bl-more">ادامه‌ی مطلب ←</span>
              </span>
            </Link>
          )}

          {shown.length === 0 ? (
            <p className="sp-hint center">نوشته‌ای با «{query}» پیدا نشد.</p>
          ) : (
            <div className="bl-grid">
              {rest.map((p) => p && <Card key={p.slug} p={p} comments={counts[subject(p)]} />)}
            </div>
          )}
        </>
      )}
    </UnitPage>
  );
}

function Card({ p, comments }: { p: BlogCard; comments?: number }) {
  return (
    <Link to={`/blog/${encodeURIComponent(p.slug)}`} className="bl-card">
      <span className="bl-cover">
        <Cover p={p} />
        <span className="bl-time">{fa(p.minutes)} دقیقه</span>
      </span>
      <span className="bl-text">
        <b>{p.title}</b>
        <span className="bl-sum">{p.summary}</span>
        <Meta p={p} comments={comments} />
      </span>
    </Link>
  );
}

/* ───────────── One post ───────────── */

type Block =
  | { kind: "h2" | "h3"; text: string; id: string }
  | { kind: "p" | "quote"; text: string }
  | { kind: "ul" | "ol"; items: string[] };

/** Plain text to blocks; headings get ids for the table of contents. */
export function parse(body: string): Block[] {
  let n = 0;
  return body
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((block): Block | null => {
      const t = block.trim();
      if (!t) return null;
      if (t.startsWith("### ")) return { kind: "h3", text: t.slice(4), id: `s${++n}` };
      if (t.startsWith("## ")) return { kind: "h2", text: t.slice(3), id: `s${++n}` };
      const lines = t.split("\n").map((l) => l.trim());
      if (lines.every((l) => l.startsWith("> "))) return { kind: "quote", text: lines.map((l) => l.slice(2)).join("\n") };
      if (lines.every((l) => l.startsWith("- "))) return { kind: "ul", items: lines.map((l) => l.slice(2)) };
      if (lines.every((l) => /^\d+[.)]\s/.test(l))) return { kind: "ol", items: lines.map((l) => l.replace(/^\d+[.)]\s/, "")) };
      return { kind: "p", text: t };
    })
    .filter((b): b is Block => b !== null);
}

function Body({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i): ReactNode => {
        switch (b.kind) {
          case "h2":
            return (
              <h2 key={i} id={b.id}>
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} id={b.id}>
                {b.text}
              </h3>
            );
          case "quote":
            return <blockquote key={i}>{b.text}</blockquote>;
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((x, k) => (
                  <li key={k}>{x}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i}>
                {b.items.map((x, k) => (
                  <li key={k}>{x}</li>
                ))}
              </ol>
            );
          default:
            return <p key={i}>{b.text}</p>;
        }
      })}
    </>
  );
}

export function BlogPostPage() {
  const { slug = "" } = useParams();
  const [data, setData] = useState<{ post: BlogPost; more: BlogCard[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  useEffect(() => {
    setData(null);
    setError(null);
    api.blog.get(slug).then(
      (r) => setData(r),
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
        <Post key={data.post.id} post={data.post} more={data.more} count={count} onCount={setCount} />
      )}
    </UnitPage>
  );
}

function Post({ post, more, count, onCount }: { post: BlogPost; more: BlogCard[]; count: number; onCount: (n: number) => void }) {
  const blocks = useMemo(() => parse(post.body), [post.body]);
  usePageMeta({ title: `${post.title} | بلاگ site4site`, description: post.summary, image: post.coverUrl, type: "article" });
  const toc = blocks.filter((b): b is Extract<Block, { kind: "h2" | "h3" }> => b.kind === "h2" || b.kind === "h3");
  const bodyRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    api.comments.counts().then((r) => onCount(r.counts[subject(post)] ?? 0), () => {});
  }, [post, onCount]);

  // Reading progress: how much of the body has scrolled past.
  useEffect(() => {
    const on = () => {
      const el = bodyRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setProgress(Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / Math.max(1, total))));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  // The heading being read lights up in the table of contents.
  useEffect(() => {
    if (!toc.length) return;
    const seen = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    toc.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, [toc]);

  return (
    <>
      <div className="bl-progress" aria-hidden="true">
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>
      <article className="bl-post">
        <header className="bl-head">
          <nav className="bl-crumbs" aria-label="مسیر">
            <Link to="/blog">بلاگ</Link>
            <span aria-hidden="true">/</span>
            <span>{post.title}</span>
          </nav>
          <h1>{post.title}</h1>
          <p className="bl-lead-p">{post.summary}</p>
          <div className="bl-byline">
            <span className="bl-av" aria-hidden="true">
              s4
            </span>
            <span>
              <b>تیم site4site</b>
              <Meta p={post} comments={count} />
            </span>
          </div>
        </header>

        <figure className="bl-hero">
          <Cover p={post} eager />
        </figure>

        <div className="bl-layout">
          <aside className="bl-side">
            {toc.length > 1 && (
              <nav className="bl-toc" aria-label="فهرست مطالب">
                <b>در این نوشته</b>
                {toc.map((h) => (
                  <a key={h.id} href={`#${h.id}`} className={`${h.kind} ${active === h.id ? "on" : ""}`}>
                    {h.text}
                  </a>
                ))}
              </nav>
            )}
            <Share title={post.title} />
            <a href="#comments" className="bl-jump">
              {count ? `${fa(count)} نظر` : "نظر بدهید"} ↓
            </a>
            {more.length > 0 && (
              <nav className="bl-fresh" aria-label="نوشته‌های تازه">
                <b>نوشته‌های تازه</b>
                {more.map((p) => (
                  <Link key={p.slug} to={`/blog/${encodeURIComponent(p.slug)}`}>
                    <span className="th">
                      <Cover p={p} />
                    </span>
                    <span className="tx">
                      <span>{p.title}</span>
                      <small>{fa(p.minutes)} دقیقه مطالعه</small>
                    </span>
                  </Link>
                ))}
              </nav>
            )}
          </aside>

          <div className="bl-main">
            <div className="bl-body" ref={bodyRef}>
              <Body blocks={blocks} />
            </div>

            <div className="bl-end">
              <span>این نوشته را برای دیگران هم بفرستید:</span>
              <Share title={post.title} />
            </div>

            <div className="bl-cta">
              <div>
                <b>سایت کسب‌وکار خودتان را می‌خواهید؟</b>
                <p>قالب‌ها را با پنل مدیریتشان امتحان کنید؛ ساختن و راه‌اندازی با ما.</p>
              </div>
              <Link to="/templates" className="s4-btn main">
                دیدن قالب‌ها
              </Link>
            </div>

            <section id="comments" className="bl-comments">
              <h2>
                نظرها <small>{fa(count)}</small>
              </h2>
              <Comments templateId={subject(post)} noun="نوشته" onCount={onCount} />
            </section>
          </div>
        </div>

        {more.length > 0 && (
          <section className="bl-related">
            <h2>نوشته‌های دیگر</h2>
            <div className="bl-grid">
              {more.map((p) => (
                <Card key={p.slug} p={p} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}

function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? "" : window.location.href.split("#")[0]!;
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return (
    <div className="bl-share">
      <a href={`https://t.me/share/url?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer" aria-label="فرستادن در تلگرام" title="تلگرام">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 4L3 11l6 2 2 6 3-4 5 4z M9 13l8-6" />
        </svg>
      </a>
      <a href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer" aria-label="فرستادن در واتس‌اپ" title="واتس‌اپ">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z" />
        </svg>
      </a>
      <a href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer" aria-label="فرستادن در ایکس" title="ایکس">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4l14 16 M19 4L5 20" />
        </svg>
      </a>
      <button
        type="button"
        aria-label="کپی نشانی"
        title={copied ? "کپی شد" : "کپی نشانی"}
        className={copied ? "done" : ""}
        onClick={() => {
          void navigator.clipboard?.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          });
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={copied ? "M5 12l5 5 9-10" : "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"} />
        </svg>
      </button>
    </div>
  );
}

