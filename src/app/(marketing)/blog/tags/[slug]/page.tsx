import Link from "next/link";
import { notFound } from "next/navigation";

import { getPublishedPosts } from "@/lib/blog";
import { formatDate } from "@/lib/utils";

interface TagPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params;
  const posts = await getPublishedPosts();
  const filtered = posts.filter((post) =>
    post.tags.some(({ tag }) => tag.slug === slug)
  );

  if (filtered.length === 0) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-16">
      <header className="mb-12 space-y-4 text-center">
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          #{filtered[0]?.tags.find(({ tag }) => tag.slug === slug)?.tag.name}
        </h1>
        <p className="text-lg text-slate-300">
          Articles about {filtered[0]?.tags.find(({ tag }) => tag.slug === slug)?.tag.name}
        </p>
      </header>

      <div className="grid gap-8 sm:grid-cols-2">
        {filtered.map((post) => (
          <article key={post.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="mb-4 flex items-center gap-3 text-xs uppercase tracking-wide text-indigo-300">
              <time dateTime={post.publishedAt?.toISOString() ?? undefined}>
                {post.publishedAt ? formatDate(post.publishedAt) : "Coming soon"}
              </time>
              <span aria-hidden="true">•</span>
              <span>{post.author?.name ?? "Vibe Team"}</span>
            </div>
            <h2 className="text-2xl font-semibold text-white">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            {post.excerpt ? (
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {post.excerpt}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
