"use client";
import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  ScanSearch,
  LogOut,
  Menu,
  Settings,
} from "lucide-react";
import { getCurrentUser, logout } from "@/lib/storage";
import type { User } from "@/lib/types";
import { Spinner } from "./ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cases", label: "Investigations", icon: FolderKanban },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = getCurrentUser();
      if (!current) router.replace("/login");
      else setUser(current);
      setLoading(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  function signOut() {
    logout();
    router.replace("/login");
  }

  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--accent)]">
        <Spinner size={32} />
      </div>
    );
  if (!user) return null;

  const initials = user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  const Sidebar = (
    <div className="flex h-full flex-col gap-2 p-4">
      <Link href="/dashboard" className="mb-4 flex items-center gap-2.5 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl btn-primary">
          <ScanSearch size={22} />
        </div>
        <div>
          <p className="text-sm font-bold leading-tight text-white">Forensic Lens</p>
          <p className="text-[10px] font-medium tracking-wider text-[var(--accent2)]">AI INVESTIGATION</p>
        </div>
      </Link>
      {NAV.map((n) => {
        const active = pathname === n.href || pathname.startsWith(n.href + "/");
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active ? "btn-primary" : "text-[var(--muted)] hover:bg-white/5 hover:text-white"
            }`}
          >
            <n.icon size={18} />
            {n.label}
          </Link>
        );
      })}
      <div className="mt-auto">
        <div className="glass mb-2 flex items-center gap-3 rounded-xl p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#4f7cff] to-[#22d3ee] text-xs font-bold text-[#04060f]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={18} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="glass sticky top-0 hidden h-screen w-64 shrink-0 border-r lg:block">{Sidebar}</aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 26, stiffness: 240 }}
              className="glass fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
            >
              {Sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 lg:hidden">
          <button onClick={() => setOpen(true)} className="text-white">
            <Menu size={22} />
          </button>
          <span className="flex items-center gap-2 font-bold text-white">
            <ScanSearch size={18} className="text-[var(--accent)]" /> Forensic Lens AI
          </span>
          <span className="w-6" />
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
