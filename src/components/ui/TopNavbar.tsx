"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useMobile } from "@/hooks/useMobile";
import { Notifications } from "@/components/notifications/Notifications";

export interface TopNavbarProps {
  user?: {
    name?: string;
    email?: string;
    avatar?: string;
  };
  onLogout?: () => void;
  showSearch?: boolean;
  className?: string;
}

export function TopNavbar({ user, className = "" }: TopNavbarProps) {
  const { isDesktop } = useMobile();
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showNotifications]);

  return (
    <nav className={`z-20 border-b border-border bg-white ${className}`}>
      <div className="flex justify-end px-6 py-2">
        <div className="flex items-center gap-4">
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-text"
              aria-label="Notifications"
              aria-expanded={showNotifications}
              onClick={() => setShowNotifications((open) => !open)}
            >
              <Bell className="h-5 w-5" id="notifications" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full z-50 mt-2">
                <Notifications
                  variant="popover"
                  onClose={() => setShowNotifications(false)}
                />
              </div>
            )}
          </div>

          <Link
            href="/settings"
            className="flex items-center gap-2 rounded-lg text-sm text-text transition-colors hover:bg-background"
          >
            <div className="flex items-center gap-2">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || "User"}
                  className="h-6 w-6 rounded-full"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
              {isDesktop && <span className="font-medium">My Account</span>}
            </div>
          </Link>
        </div>
      </div>
    </nav>
  );
}
