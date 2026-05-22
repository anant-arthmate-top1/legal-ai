import { useUserContext } from "@/context/userContext";
import { routeConfig } from "@/lib/routeConfig";
import { signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GeneralSettings } from "./GeneralSettings";
import { TeamManagement } from "./TeamManagement";
import { Notifications } from "../notifications/Notifications";

type SettingsTab = "general" | "team" | "notifications" | "subscription";

const TAB_STYLES = {
  active: "bg-white text-gray-800 shadow-sm",
  inactive: "text-gray-600 hover:text-gray-800",
};

export function Settings() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const { dispatchUser } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    if (tabParam === "notifications") {
      setActiveTab("notifications");
    } else if (tabParam === "team") {
      setActiveTab("team");
    } else if (tabParam === "general" || !tabParam) {
      setActiveTab("general");
    }
  }, [tabParam]);

  const handleLogout = async () => {
    dispatchUser({ type: "LOGOUT_USER" });
    await signOut({ redirect: false });
    router.push(routeConfig.publicRoutes.login);
  };

  const setTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    if (tab === "subscription") {
      router.push(routeConfig.privateRoutes.subscriptions);
      return;
    }
    const query = tab === "general" ? "" : `?tab=${tab}`;
    router.replace(`/settings${query}`);
  };

  return (
    <div className="flex h-full flex-col bg-gray-50">
      <div className="border-b bg-white p-6">
        <h1 className="mb-6 text-2xl font-semibold text-gray-800">Settings</h1>

        <div className="flex w-fit space-x-1 rounded-lg bg-gray-100 p-1">
          <button
            type="button"
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              activeTab === "general" ? TAB_STYLES.active : TAB_STYLES.inactive
            }`}
            onClick={() => setTab("general")}
          >
            General
          </button>
          <button
            type="button"
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              activeTab === "notifications" ? TAB_STYLES.active : TAB_STYLES.inactive
            }`}
            onClick={() => setTab("notifications")}
          >
            Notifications
          </button>
          <button
            type="button"
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              activeTab === "team" ? TAB_STYLES.active : TAB_STYLES.inactive
            }`}
            onClick={() => setTab("team")}
          >
            Team management
          </button>
          <button
            type="button"
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              activeTab === "subscription" ? TAB_STYLES.active : TAB_STYLES.inactive
            }`}
            onClick={() => setTab("subscription")}
          >
            Subscription
          </button>
        </div>
      </div>

      <div className="flex-1 p-6">
        {activeTab === "general" && <GeneralSettings onLogout={handleLogout} />}
        {activeTab === "team" && <TeamManagement />}
        {activeTab === "notifications" && (
          <div className="overflow-hidden rounded-lg border bg-white">
            <Notifications variant="embedded" />
          </div>
        )}
      </div>
    </div>
  );
}
