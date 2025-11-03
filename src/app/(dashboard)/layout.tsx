import Link from "next/link";
import type { PropsWithChildren } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";
import { hasAtLeastRole } from "@/lib/auth/permissions";
import type { Role } from "@/generated/prisma/enums";

const navLinks = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/courses", label: "Your Courses" },
  { href: "/dashboard/settings", label: "Settings" },
];

const adminLinks = [
  { href: "/admin", label: "Admin Dashboard" },
];

export default async function DashboardLayout({ children }: PropsWithChildren) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/sign-in?redirect=/dashboard");
  }

  const canManage = hasAtLeastRole(user.role as Role | undefined, "INSTRUCTOR");

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="hidden w-64 flex-col border-r border-slate-900 bg-slate-950/80 p-6 md:flex">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-wide text-indigo-300">Welcome back</p>
          <p className="mt-1 text-lg font-semibold text-white">{user.name ?? user.email}</p>
        </div>
        <nav className="flex flex-1 flex-col gap-6 text-sm">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Dashboard</p>
            <ul className="space-y-2">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-300 transition hover:bg-slate-900 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {canManage ? (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-wide text-slate-500">Management</p>
              <ul className="space-y-2">
                {adminLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-300 transition hover:bg-slate-900 hover:text-white"
                    >
                      <span>{item.label}</span>
                      <span aria-hidden>↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </nav>
        <Link
          href="/auth/sign-out"
          className="mt-auto inline-flex items-center justify-center rounded-lg border border-slate-800 px-3 py-2 text-xs font-medium uppercase tracking-wide text-slate-400 transition hover:border-indigo-400 hover:text-indigo-200"
        >
          Sign out
        </Link>
      </aside>
      <main className="flex-1">
        <header className="border-b border-slate-900 bg-slate-950/60 px-6 py-4 backdrop-blur md:hidden">
          <p className="text-sm text-slate-300">Dashboard</p>
        </header>
        <div className="px-6 py-10">{children}</div>
      </main>
    </div>
  );
}
