import { useState } from "react";
import type { JSX, ReactNode } from "react";
import UserMenu from "./UserMenu";

interface AppLayoutProps {
  children: ReactNode;
}

function Logo(): JSX.Element {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
        ✓
      </span>
      <span className="text-xl font-bold text-gray-900">Taskflow</span>
    </div>
  );
}

function NavLinks(): JSX.Element {
  return (
    <nav className="space-y-1">
      <a
        href="#"
        aria-current="page"
        className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-2 font-medium text-blue-700"
      >
        <span aria-hidden="true">▦</span>
        Tasks
      </a>
    </nav>
  );
}

export default function AppLayout({ children }: AppLayoutProps): JSX.Element {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-gray-200 bg-white p-5 md:flex md:sticky md:top-0 md:h-screen">
        <Logo />
        <div className="mt-8 flex-1">
          <NavLinks />
        </div>
        <UserMenu />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="rounded-lg p-2 text-xl text-gray-700 hover:bg-gray-100"
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </header>

      {mobileOpen && (
        <div className="space-y-4 border-b border-gray-200 bg-white p-4 md:hidden">
          <NavLinks />
          <UserMenu />
        </div>
      )}

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}