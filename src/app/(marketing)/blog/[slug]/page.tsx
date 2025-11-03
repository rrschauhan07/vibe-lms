import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { PostStatus } from "@/generated/prisma/enums";
import { getPostBySlug, getPublishedPosts } from "@/lib/blog";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  const posts = await getPublishedPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

interface BlogPostPageProps {
  params: {
    slug: string;
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = params;
  const post = await getPostBySlug(slug);

  if (!post || post.status !== PostStatus.PUBLISHED) {
    notFound();
  }

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-16">
      <header className="mb-12 space-y-4 text-center">
        <div className="flex justify-center gap-3 text-xs uppercase tracking-wide text-indigo-300">
          <time dateTime={post.publishedAt?.toISOString() ?? undefined}>
            {post.publishedAt ? formatDate(post.publishedAt) : "Coming soon"}
          </time>
          <span aria-hidden="true">•</span>
          <span>{post.author?.name ?? "Vibe Team"}</span>
        </div>
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          {post.title}
        </h1>
        {post.tags.length > 0 ? (
          <ul className="flex flex-wrap justify-center gap-2 text-xs text-indigo-200">
            {post.tags.map(({ tag }) => (
              <li key={tag.slug} className="rounded-full border border-indigo-500/40 px-3 py-1">
                #{tag.name}
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      <div className="prose prose-invert prose-indigo mx-auto max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </div>
    </article>
  );
}
