import Link from "next/link";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";
import { getCourseBySlug, formatCourseLevel } from "@/lib/courses";

interface CourseDetailPageProps {
  params: {
    slug: string;
  };
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { slug } = params;
  const [course, user] = await Promise.all([getCourseBySlug(slug), getCurrentUser()]);

  if (!course || !course.isPublished) {
    notFound();
  }

  const lessonCount = course.modules.reduce(
    (total, module) => total + module.lessons.length,
    0,
  );
  const totalMinutes = course.modules.reduce(
    (total, module) =>
      total +
      module.lessons.reduce((moduleTotal, lesson) => moduleTotal + (lesson.duration ?? 0), 0),
    0,
  );

  const isEnrolled = user
    ? course.enrollments.some(
        (enrollment) => enrollment.userId === user.id && enrollment.status !== "CANCELED",
      )
    : false;

  const primaryAction = (() => {
    if (isEnrolled) {
      return (
        <Link
          href={`/dashboard/courses/${course.slug}`}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          Continue learning
        </Link>
      );
    }

    if (user) {
      return (
        <button
          type="button"
          disabled
          className="inline-flex items-center justify-center rounded-lg bg-slate-800 px-5 py-3 text-sm font-medium text-slate-400"
        >
          Checkout coming soon
        </button>
      );
    }

    return (
      <Link
        href={`/auth/sign-in?redirect=/courses/${course.slug}`}
        className="inline-flex items-center justify-center rounded-lg border border-indigo-500/50 px-5 py-3 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950"
      >
        Sign in to enroll
      </Link>
    );
  })();

  const previewLessons = course.modules
    .flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, moduleTitle: module.title })))
    .filter((lesson) => lesson.isPreview)
    .slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16">
      <div className="grid gap-12 lg:grid-cols-[2fr,1fr] lg:items-start">
        <div className="space-y-8">
          <div className="space-y-4">
            <span className="inline-flex items-center rounded-full bg-indigo-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-300">
              {formatCourseLevel(course.level)}
            </span>
            <h1 className="text-4xl font-semibold text-white sm:text-5xl">{course.title}</h1>
            <p className="text-lg text-slate-300">
              {course.summary ??
                "Practical, modern training for creators building and scaling their learning business."}
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-white">What you&apos;ll learn</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {course.modules.map((module) => (
                <div
                  key={module.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 shadow-inner"
                >
                  <h3 className="text-lg font-medium text-white">{module.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    {module.lessons.length} lesson{module.lessons.length === 1 ? "" : "s"}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-300">
                    {module.lessons.slice(0, 3).map((lesson) => (
                      <li key={lesson.id} className="flex items-center gap-2">
                        <span className="block h-1.5 w-1.5 rounded-full bg-indigo-400" />
                        <span>{lesson.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {previewLessons.length > 0 ? (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Preview lessons</h2>
              <ul className="space-y-3">
                {previewLessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-sm text-slate-200"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-white">{lesson.title}</p>
                        <p className="text-xs text-slate-400">{lesson.moduleTitle}</p>
                      </div>
                      {lesson.duration ? (
                        <span className="text-xs text-slate-400">{lesson.duration} min</span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-8">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-wide text-indigo-300">Course includes</p>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>• {lessonCount} lessons ({totalMinutes} min)</li>
              <li>• Lifetime access to updates</li>
              <li>• Downloadable resources</li>
              <li>• Certificate of completion</li>
            </ul>
          </div>

          <div className="space-y-3">
            {course.price ? (
              <p className="text-3xl font-semibold text-white">
                {(course.price.amount / 100).toLocaleString("en-US", {
                  style: "currency",
                  currency: course.price.currency ?? "usd",
                })}
                {course.price.mode === "RECURRING" && course.price.interval
                  ? ` / ${course.price.interval}`
                  : ""}
              </p>
            ) : (
              <p className="text-3xl font-semibold text-white">Free Course</p>
            )}
            {primaryAction}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">What happens next?</p>
            <ol className="space-y-2">
              <li>1. Sign in or create an account</li>
              <li>2. Complete checkout (coming soon)</li>
              <li>3. Access lessons from your dashboard</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
