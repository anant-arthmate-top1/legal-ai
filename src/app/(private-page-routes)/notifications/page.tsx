"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Legacy route — notifications live under Settings */
export default function NotificationsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/settings?tab=notifications");
  }, [router]);

  return null;
} 