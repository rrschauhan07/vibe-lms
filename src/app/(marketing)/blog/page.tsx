import Link from "next/link";

import { getPublishedPosts } from "@/lib/blog";
import { formatDate } from "@/lib/utils";

export const metadata = {
  title: "Blog | Vibe LMS",
  description:
    "Insights on building and scaling modern learning businesses with Vibe LMS.",
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-16">
      <header className="mb-12 space-y-4 text-center">
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          Learn. Build. Grow.
        </h1>
        <p className="text-lg text-slate-300">
          Strategies, product updates, and creator spotlights for the Vibe LMS
          community.
        </p>
      </header>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center text-slate-300">
          <p>No posts yet. Check back soon for fresh content!</p>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-indigo-400"
            >
              <div className="mb-4 flex items-center gap-3 text-xs uppercase tracking-wide text-indigo-300">
                <time dateTime={post.publishedAt?.toISOString() ?? undefined}>
                  {post.publishedAt ? formatDate(post.publishedAt) : "Coming soon"}
                </time>
                <span aria-hidden="true">•</span>
                <span>{post.author?.name ?? "Vibe Team"}</span>
              </div>
              <h2 className="text-2xl font-semibold text-white">
                <Link href={`/blog/${post.slug}`} className="transition group-hover:text-indigo-300">
                  {post.title}
                </Link>
              </h2>
              {post.excerpt ? (
                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-300">
                  {post.excerpt}
                </p>
              ) : null}
              {post.tags.length > 0 ? (
                <ul className="mt-6 flex flex-wrap gap-2 text-xs text-indigo-200">
                  {post.tags.map(({ tag }) => (
                    <li key={tag.slug} className="rounded-full border border-indigo-500/40 px-3 py-1">
                      #{tag.name}
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
