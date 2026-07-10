"use client";

import { useCallback } from "react";

export default function ScrollLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      window.history.replaceState(null, "", href);
    }
  }, [href]);

  return <a href={href} className={className} onClick={handleClick}>{children}</a>;
}