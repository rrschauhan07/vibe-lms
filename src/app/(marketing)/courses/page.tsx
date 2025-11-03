import Link from "next/link";

import { CourseLevel, PriceMode } from "@/generated/prisma/enums";
import { getPublishedCourses } from "@/lib/courses";
import { formatCourseLevel } from "@/lib/courses";

const priceLabel = (price?: {
  amount: number;
  currency: string;
  mode: PriceMode;
  interval: string | null;
}) => {
  if (!price) return "Free";

  const amount = (price.amount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: price.currency.toUpperCase(),
  });

  if (price.mode === "RECURRING" && price.interval) {
    return `${amount} / ${price.interval}`;
  }

  return amount;
};

export const metadata = {
  title: "Courses | Vibe LMS",
  description:
    "Browse premium and free courses built to launch your learning business.",
};

export default async function CoursesPage() {
  const courses = await getPublishedCourses();

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16">
      <header className="mb-12 space-y-4 text-center">
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          Courses built for revenue and impact
        </h1>
        <p className="text-lg text-slate-300">
          Structured programs with progress tracking, community, and certifications.
        </p>
      </header>

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center text-slate-300">
          <p>No courses available yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-indigo-400"
            >
              <div className="mb-4 flex justify-between text-xs uppercase tracking-wide text-indigo-300">
                <span>{formatCourseLevel(course.level as CourseLevel)}</span>
                <span>{course.modules.reduce((count, module) => count + module.lessons.length, 0)} lessons</span>
              </div>
              <h2 className="text-2xl font-semibold text-white">
                <Link href={`/courses/${course.slug}`}>{course.title}</Link>
              </h2>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-300">
                {course.summary ?? "Comprehensive training to upskill your learning business."}
              </p>
              <div className="mt-6 flex items-center justify-between text-sm text-slate-200">
                <span className="text-lg font-semibold text-white">
                  {priceLabel(course.price ?? undefined)}
                </span>
                <Link
                  href={`/courses/${course.slug}`}
                  className="rounded-lg border border-indigo-500/50 px-4 py-2 text-xs font-medium uppercase tracking-wide text-indigo-200 transition hover:border-indigo-300"
                >
                  View details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
