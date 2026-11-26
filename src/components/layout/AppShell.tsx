"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import {
  AwardIcon,
  BookIcon,
  CheckSquareIcon,
  CloseIcon,
  FileTextIcon,
  GridIcon,
  MenuIcon,
  SearchIcon,
  ShieldCheckIcon,
  UserIcon,
  UsersIcon,
} from "@/components/icons/NavIcons";
import { LogoutButton } from "@/features/auth/components/LogoutButton";
import { getInitials } from "@/utils/format";

export type NavIconKey =
  | "grid"
  | "book"
  | "file"
  | "check"
  | "users"
  | "shield"
  | "award"
  | "user";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconKey;
}

export interface NavGroup {
  heading: string;
  items: NavItem[];
}

interface AppShellProps {
  roleLabel: string;
  userName: string;
  userSubtitle: string;
  avatarUrl?: string | null;
  navGroups: NavGroup[];
  searchActionPath: string;
  searchPlaceholder: string;
  currentDateLabel: string;
  children: ReactNode;
}

function renderNavIcon(key: NavIconKey) {
  const cls = "h-4 w-4 shrink-0";
  switch (key) {
    case "grid":
      return <GridIcon className={cls} />;
    case "book":
      return <BookIcon className={cls} />;
    case "file":
      return <FileTextIcon className={cls} />;
    case "check":
      return <CheckSquareIcon className={cls} />;
    case "users":
      return <UsersIcon className={cls} />;
    case "shield":
      return <ShieldCheckIcon className={cls} />;
    case "award":
      return <AwardIcon className={cls} />;
    case "user":
      return <UserIcon className={cls} />;
  }
}

export function AppShell({
  roleLabel,
  userName,
  userSubtitle,
  avatarUrl,
  navGroups,
  searchActionPath,
  searchPlaceholder,
  currentDateLabel,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDialogElement>(null);

  const openDrawer = () => {
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

  const isNavActive = (href: string) => {
    if (href === "/admin" || href === "/tutor" || href === "/anggota") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between bg-subtle px-4 py-5">
      <div>
        <div className="flex items-center justify-between gap-2 px-1 pb-5">
          <div className="flex items-center gap-3 min-w-0">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={`Foto profil ${userName}`}
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-xl border border-border object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-bold text-white">
                {getInitials(userName)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">
                {userName}
              </p>
              <p className="truncate text-xs text-ink-muted">
                {roleLabel} | {userSubtitle}
              </p>
            </div>
          </div>
          {onNavigate ? (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Tutup menu navigasi"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border bg-canvas text-ink lg:hidden"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        <nav aria-label="Navigasi utama dashboard" className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.heading}>
              <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {group.heading}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const active = isNavActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "border border-border bg-canvas text-ink"
                            : "text-ink-muted hover:bg-canvas/70 hover:text-ink"
                        }`}
                      >
                        <span
                          className={
                            active ? "text-accent" : "text-slate-500"
                          }
                        >
                          {renderNavIcon(item.icon)}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-border pt-4">
        <Link
          href="/about"
          onClick={onNavigate}
          className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-ink-muted hover:bg-canvas/70 hover:text-ink"
        >
          Tentang AkademiHub
        </Link>
        <LogoutButton className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-left text-sm font-medium text-ink transition-colors hover:bg-muted disabled:opacity-60" />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh] bg-canvas">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-subtle lg:block">
        <div className="sticky top-0 h-[100dvh] overflow-y-auto">
          {sidebarContent()}
        </div>
      </aside>

      {/* Drawer Navigasi Mobile (<dialog> native top-layer dengan Esc & inert otomatis) */}
      <dialog
        ref={drawerRef}
        aria-label="Menu navigasi mobile"
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            closeDrawer();
          }
        }}
        className="m-0 h-full max-h-none w-72 max-w-[85vw] border-r border-border bg-subtle p-0 lg:hidden"
      >
        {sidebarContent(closeDrawer)}
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 border-b border-border bg-canvas/95 backdrop-blur-xs">
          <div className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={openDrawer}
                aria-label="Buka menu navigasi"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border bg-subtle text-ink lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>

              <search className="w-full max-w-md">
                <form
                  action={searchActionPath}
                  method="GET"
                  className="relative flex items-center"
                >
                  <label htmlFor="topbar-search" className="sr-only">
                    {searchPlaceholder}
                  </label>
                  <SearchIcon className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                  <input
                    id="topbar-search"
                    name="q"
                    type="search"
                    enterKeyHint="search"
                    placeholder={searchPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-border bg-subtle pl-9 pr-3 text-base text-ink placeholder:text-slate-400 focus:border-accent focus:bg-canvas sm:text-sm"
                  />
                </form>
              </search>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex min-h-[36px] items-center rounded-xl border border-border bg-subtle px-3 text-xs font-medium text-ink-muted tabular-nums">
                {currentDateLabel}
              </span>
              <Link
                href="/"
                className="inline-flex min-h-[36px] items-center rounded-xl border border-border bg-canvas px-3 text-xs font-medium text-ink hover:bg-subtle"
              >
                Beranda
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
