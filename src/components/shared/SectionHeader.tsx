"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: string;
  count?: number | string;
  actionHref?: string;
  actionLabel?: string;
}

export default function SectionHeader({
  icon,
  title,
  count,
  actionHref,
  actionLabel = "Vedi tutto",
}: SectionHeaderProps) {
  return (
    <div className="r-dash-sec">
      <div className="r-dash-sec__left">
        <div className="r-dash-sec__mark">{icon}</div>
        <h2>{title}</h2>
        {count !== undefined && Number(count) > 0 && (
          <span className="rounded-full border-2 border-[#151816] bg-emerald-200 px-2 py-0.5 text-[11px] font-black text-emerald-900">
            {count}
          </span>
        )}
      </div>
      {actionHref && (
        <Link href={actionHref} className="r-dash-link">
          {actionLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
