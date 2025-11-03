import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col justify-center bg-slate-950 px-6 py-24 text-slate-100">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-6 lg:max-w-xl">
          <span className="inline-flex items-center rounded-full bg-indigo-500/10 px-4 py-1 text-sm font-semibold tracking-wide text-indigo-300">
            Vibe LMS
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Launch your learning business with speed and confidence.
          </h1>
          <p className="text-lg text-slate-300">
            Publish beautiful lessons, sell premium courses, and manage your community in a single, modern platform. Built with performance, accessibility, and growth in mind.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/auth/sign-in"
              className="inline-flex items-center justify-center rounded-lg bg-indigo-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              Access your dashboard
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium text-slate-200 transition hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              Explore courses
            </Link>
          </div>
        </div>
        <div className="relative isolate overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/40 p-8 shadow-xl backdrop-blur">
          <div className="grid grid-cols-2 gap-6 text-sm text-slate-300 sm:grid-cols-3">
            <div>
              <p className="text-3xl font-semibold text-white">120+</p>
              <p>Published lessons</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-white">4.9/5</p>
              <p>Learner satisfaction</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-white">15k</p>
              <p>Community members</p>
            </div>
          </div>
          <div className="mt-8 space-y-3">
            <p className="text-base font-semibold text-white">What you get</p>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>• Markdown & WYSIWYG authoring</li>
              <li>• Stripe-powered checkout</li>
              <li>• Progress tracking & certificates</li>
              <li>• Admin insights & reporting</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
