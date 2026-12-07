"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageCircle, NotebookPen, Stethoscope, User } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/log", label: "Log", icon: NotebookPen },
  { href: "/vet", label: "Vet", icon: Stethoscope },
  { href: "/profile", label: "Me", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  // No menu on the login and sign-up screens
  if (pathname === "/login" || pathname === "/signup") return null;

  return (
    <nav className="fixed inset-x-0 bottom-4 z-50 mx-auto w-[calc(100%-2.5rem)] max-w-sm">
      <ul className="flex items-center justify-between rounded-full bg-white p-2 shadow-lg shadow-black/5">
        {tabs.map(({ href, label, icon: Icon }) => {
          // Home stays highlighted on pet pages too
          const active =
            href === "/"
              ? pathname === "/" || pathname.startsWith("/pets") || pathname.startsWith("/food")
              : href === "/vet"
              ? pathname.startsWith("/vet") || pathname.startsWith("/live")
              : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium transition ${
                  active ? "bg-brand text-white" : "text-muted hover:text-ink"
                }`}
              >
                <Icon size={20} />
                {active && <span>{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
