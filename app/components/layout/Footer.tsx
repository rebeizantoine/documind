import Link from "next/link";
import { Cpu } from "lucide-react";

const linkStyle = "hover:text-slate-900 hover:underline";

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-sm text-slate-600 md:flex-row">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-slate-900"
        >
          <Cpu aria-hidden className="h-5 w-5 text-blue-600" />
          <span>
            Docu<span className="text-blue-600">Mind</span>
          </span>
        </Link>
        <p>Built with Next.js, Express, MongoDB and OpenAI</p>
        <div className="flex gap-5">
          <a
            href="https://github.com/rebeizantoine/documind"
            className={linkStyle}
          >
            Frontend code
          </a>
          <a
            href="https://github.com/rebeizantoine/documind-backend"
            className={linkStyle}
          >
            Backend code
          </a>
        </div>
      </div>
    </footer>
  );
}
