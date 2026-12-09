"use client";

import { track } from "@/lib/posthog";
import { goToUnlock } from "./checkout";

/**
 * Anchor that records a cta_clicked event before navigating.
 * With `checkout`, it takes the visitor to the unlock form (or back up to the
 * cards if they haven't flipped both yet).
 */
export default function CtaLink({
  href, location, className, children, newTab = false, checkout = false,
}: {
  href: string;
  location: string;
  className?: string;
  children: React.ReactNode;
  newTab?: boolean;
  checkout?: boolean;
}) {
  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    track("cta_clicked", { product: "blind-reading", location });
    if (!checkout) return;
    e.preventDefault();
    goToUnlock();
  }

  return (
    <a
      href={href}
      className={className}
      target={newTab ? "_blank" : undefined}
      rel="noopener"
      onClick={onClick}
    >
      {children}
    </a>
  );
}
