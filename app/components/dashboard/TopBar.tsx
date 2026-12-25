
"use client";

import {
  Bars3Icon,
  UserCircleIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

import { useRouter } from "next/navigation";
import { BookingAlerts } from "./BookingAlerts";
import { NotificationBell } from "./NotificationBell";

interface TopBarProps {
  pageLabel: string;
  status?: {
    label: string;
    color: string;
    bg: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  } | null;
  onOpenSidebar: () => void;
  userInitial?: string;
  userName?: string;
}

export function TopBar({
  pageLabel,
  status,
  onOpenSidebar,
  userInitial,
  userName,
}: TopBarProps) {
  const router = useRouter();

  const StatusIcon = status?.icon;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#E6DDCA] bg-[#FFFEFB]/95 backdrop-blur-md">
      <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* Left: Navigation and page title */}

        <div className="flex min-w-0 items-center gap-3">

          {/* Mobile sidebar button */}

          <button
            type="button"
            onClick={onOpenSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6DDCA] bg-white text-[#574832] transition-colors hover:bg-[#F7F1E6] hover:text-[#9A6426] focus:outline-none focus:ring-2 focus:ring-[#D6B77D]/50 md:hidden"
            aria-label="Open sidebar"
          >
            <Bars3Icon className="h-5 w-5" />
          </button>

          {/* Page heading */}

          <div className="min-w-0">
            <div className="hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#9A8D77] md:flex">
              <span>Workspace</span>
              <ChevronRightIcon className="h-3 w-3 text-[#B9AA91]" />
              <span className="truncate text-[#9A6426]">
                {pageLabel}
              </span>
            </div>

            <h1 className="truncate text-[17px] font-semibold tracking-[-0.02em] text-[#302719] sm:text-lg">
              {pageLabel}
            </h1>

            <p className="hidden text-xs text-[#8B7E68] md:block">
              Manage your salon and business activities
            </p>
          </div>
        </div>

        {/* Right: Status, notifications and profile */}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {/* Salon status */}

          {status && (
            <div
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold sm:inline-flex ${status.bg} ${status.color}`}
            >
              {StatusIcon && (
                <StatusIcon className="h-3.5 w-3.5" />
              )}

              <span>{status.label}</span>
            </div>
          )}

          <BookingAlerts />
          {/* Notification bell */}

          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-transparent transition-colors hover:border-[#E6DDCA] hover:bg-[#F7F1E6]">
            <NotificationBell />
          </div>

          {/* Profile / Settings */}

          <button
            type="button"
            onClick={() => router.push("/dashboard/settings")}
            className="group flex items-center gap-2 rounded-xl border border-[#E6DDCA] bg-white py-1.5 pl-1.5 pr-2.5 transition-all hover:border-[#D6B77D] hover:bg-[#FDF8EF] focus:outline-none focus:ring-2 focus:ring-[#D6B77D]/50 sm:gap-2.5 sm:pr-3"
            aria-label="Open profile settings"
          >
            {/* Avatar */}

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E7D5B5] bg-[#F4E8D1] text-[#80521F] transition-colors group-hover:bg-[#EEDDBD]">
              {userInitial ? (
                <span className="text-sm font-bold">
                  {userInitial.charAt(0).toUpperCase()}
                </span>
              ) : (
                <UserCircleIcon className="h-5 w-5" />
              )}
            </div>

            {/* User name */}

            {userName && (
              <div className="hidden min-w-0 text-left sm:block">
                <p className="max-w-[130px] truncate text-xs font-semibold text-[#302719]">
                  {userName}
                </p>

                <p className="text-[10px] text-[#8B7E68]">
                  Account settings
                </p>
              </div>
            )}

            <ChevronRightIcon className="hidden h-3.5 w-3.5 text-[#A99A82] transition-transform group-hover:translate-x-0.5 group-hover:text-[#9A6426] sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
