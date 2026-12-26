"use client";

import Link from "next/link";
import { endSession, useSession } from "@/lib/session";

const buttonStyle =
  "rounded-lg bg-slate-900 px-4 py-2 text-white transition-colors hover:bg-slate-800";

export default function Navbar() {
  const session = useSession();

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Docu<span className="text-blue-600">Mind</span>
        </Link>

        <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
          {session && (
            <>
              <span className="hidden max-w-48 truncate sm:block">
                {session.user.email}
              </span>
              <Link href="/dashboard" className="hover:text-slate-900">
                Documents
              </Link>
              <button
                type="button"
                onClick={() => endSession()}
                className={buttonStyle}
              >
                Log out
              </button>
            </>
          )}
          {session === null && (
            <>
              <Link href="/login" className="hover:text-slate-900">
                Log in
              </Link>
              <Link href="/register" className={buttonStyle}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
