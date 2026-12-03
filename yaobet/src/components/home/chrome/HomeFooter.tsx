/* ============================================================================
 * HomeFooter — the footer of the home route
 * ----------------------------------------------------------------------------
 * Brand, "Về chúng tôi" and "Hỗ trợ" in an auto-fit grid, then the copyright
 * line. Static content; the link lists are always open, on mobile as well.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { subscribeNever } from "@/lib/home/clock";
import { HOME_COPY } from "@/lib/home/copy";

const { about, support } = HOME_COPY.footer;

const GROUPS: { id: string; title: string; links: { href: string; label: string }[] }[] = [
  {
    id: "home-footer-about",
    title: about.title,
    links: [
      { href: "/gioi-thieu", label: about.links.intro },
      { href: "/tai-app", label: about.links.app },
    ],
  },
  {
    id: "home-footer-support",
    title: support.title,
    links: [
      { href: "/tro-giup", label: support.links.help },
      { href: "/cuoc-hop-le", label: support.links.contribution },
      { href: "/cuoc-hop-le?tab=han-che", label: support.links.restricted },
    ],
  },
];

/* The year is read when the footer renders, never when the module loads. */
const currentYear = () => new Date().getFullYear();

export function HomeFooter() {
  const year = useSyncExternalStore(subscribeNever, currentYear, currentYear);

  return (
    <footer className="home-chrome-footer">
      <div className="home-chrome-footer-grid">
        <div className="home-chrome-footer-brand">
          <Image
            src="/assets/brand/logo.svg"
            alt={HOME_COPY.brand}
            width={140}
            height={36}
            unoptimized
            className="home-chrome-logo-img"
          />
          <p className="home-chrome-footer-tagline">{HOME_COPY.footer.tagline}</p>
        </div>

        {GROUPS.map((group) => (
          <nav key={group.id} className="home-chrome-footer-group" aria-labelledby={group.id}>
            <h2 id={group.id} className="home-chrome-footer-title">
              {group.title}
            </h2>
            <ul className="home-chrome-footer-list">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="home-chrome-footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Server and browser can sit on either side of midnight on 31 December;
       *  the server's year then stays until the next render. */}
      <p className="home-chrome-footer-copy" suppressHydrationWarning>
        {HOME_COPY.footer.copyright(year)}
      </p>
    </footer>
  );
}
