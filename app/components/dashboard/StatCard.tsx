
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";

interface StatCardProps {
  label: string;
  value: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  color?: string;
  href?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  color = "text-[#9A6426]",
  href,
}: StatCardProps) {
  const content = (
    <div className="flex h-full flex-col">
      {/* Icon */}

      <div className="mb-4 flex items-center justify-between">
        <div
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#EDE5D5] bg-[#FDF8EF] ${color}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        {href && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[#A0927C] transition-all group-hover:bg-[#F7EEDC] group-hover:text-[#9A6426]">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M4.5 10h11M10 4.5l5.5 5.5L10 15.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
      </div>

      {/* Value */}

      <p className="text-2xl font-bold tracking-tight text-[#302719] sm:text-[28px]">
        {value}
      </p>

      {/* Label */}

      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8B7E68] sm:text-[11px]">
        {label}
      </p>
    </div>
  );

  const baseClasses = `
    group block h-full rounded-2xl
    border border-[#E6DDCA]
    bg-[#FFFEFB] p-4 sm:p-5
    shadow-[0_2px_8px_rgba(48,39,25,0.025)]
    transition-all duration-200
  `;

  if (href) {
    return (
      <Link
        href={href}
        className={`${baseClasses} hover:-translate-y-0.5 hover:border-[#D6B77D] hover:shadow-[0_6px_18px_rgba(48,39,25,0.07)] focus:outline-none focus:ring-2 focus:ring-[#D6B77D]/50`}
      >
        {content}
      </Link>
    );
  }

  return (
    <div className={baseClasses}>
      {content}
    </div>
  );
}
