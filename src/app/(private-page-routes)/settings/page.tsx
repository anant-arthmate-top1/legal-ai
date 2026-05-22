"use client";

import { Suspense } from "react";
import { Settings } from "@/components/settings/Settings";
import { IconLoader } from "@/components/Loader";

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center p-12">
          <IconLoader />
        </div>
      }
    >
      <Settings />
    </Suspense>
  );
}
