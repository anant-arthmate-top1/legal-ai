import { useState } from "react";
import { Bell, Filter } from "lucide-react";
import { useRouter } from "next/navigation";
import { NotificationData, NotificationFilters, PaginationData } from "./types";
import { NotificationItem } from "./NotificationItem";
import { FilterModal } from "./FilterModal";
import Header from "../ui/Header";
import Button from "../ui/Button";
import { IconLoader } from "../Loader";
import { formatNotificationDateTime, useNotifications } from "./useNotifications";

type NotificationsVariant = "page" | "popover" | "embedded";

interface NotificationsProps {
  variant?: NotificationsVariant;
  onClose?: () => void;
}

const POPOVER_LIMIT = 8;

export function Notifications({ variant = "page", onClose }: NotificationsProps) {
  const router = useRouter();
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState<NotificationFilters>({});
  const [pagination, setPagination] = useState<PaginationData>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: variant === "popover" ? POPOVER_LIMIT : 10,
  });

  const { notifications, isLoading, pagination: resolvedPagination } = useNotifications(
    filters,
    pagination,
    { limit: variant === "popover" ? POPOVER_LIMIT : pagination.itemsPerPage }
  );

  const handleFilterApply = (newFilters: NotificationFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
    setShowFilterModal(false);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= resolvedPagination.totalPages) {
      setPagination((prev) => ({ ...prev, currentPage: newPage }));
    }
  };

  const hasActiveFilters = Object.keys(filters).some(
    (key) =>
      filters[key as keyof NotificationFilters] &&
      filters[key as keyof NotificationFilters]?.trim() !== ""
  );

  const handleNotificationClick = (notification: NotificationData) => {
    const caseId = notification.case_id || notification.caseId;
    if (caseId) {
      onClose?.();
      router.push(`/case-details/${caseId}`);
    }
  };

  const handleViewAll = () => {
    onClose?.();
    router.push("/settings?tab=notifications");
  };

  const listContent = (
    <>
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader />
        </div>
      ) : notifications.length > 0 ? (
        <div className={variant === "popover" ? "divide-y divide-border" : "space-y-2"}>
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              formatDateTime={formatNotificationDateTime}
              onClick={handleNotificationClick}
              compact={variant === "popover"}
            />
          ))}
        </div>
      ) : (
        <div
          className={`flex flex-col items-center justify-center text-center ${
            variant === "popover" ? "py-10 px-4" : "h-full min-h-[200px]"
          }`}
        >
          <Bell className="mb-3 h-10 w-10 text-muted" />
          <h3 className="mb-1 text-sm font-medium text-text">No notifications</h3>
          <p className="max-w-xs text-xs text-muted">
            {hasActiveFilters
              ? "No notifications match your filters."
              : "You're all caught up! New notifications will appear here."}
          </p>
          {hasActiveFilters && variant !== "popover" && (
            <button
              type="button"
              onClick={() => {
                setFilters({});
                setPagination((prev) => ({ ...prev, currentPage: 1 }));
              }}
              className="mt-4 rounded-md border border-border px-4 py-2 text-sm hover:bg-background-dark"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </>
  );

  if (variant === "popover") {
    return (
      <div className="flex w-[22rem] flex-col overflow-hidden rounded-xl border border-border bg-white shadow-lg sm:w-96">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="text-sm font-semibold text-text">Notifications</h3>
          <Button variant="ghost" size="sm" onClick={handleViewAll}>
            View all
          </Button>
        </div>
        <div className="max-h-[min(24rem,60vh)] overflow-y-auto">{listContent}</div>
      </div>
    );
  }

  if (variant === "embedded") {
    return (
      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-border p-4">
          <p className="text-sm text-muted">
            {resolvedPagination.totalItems} notification
            {resolvedPagination.totalItems !== 1 ? "s" : ""}
          </p>
          <Button variant="secondary" size="sm" onClick={() => setShowFilterModal(true)}>
            <Filter className="h-4 w-4" />
            {hasActiveFilters ? "Filters applied" : "Filter"}
          </Button>
        </div>
        <div className="max-h-[calc(100vh-16rem)] overflow-y-auto">{listContent}</div>
        {notifications.length > 0 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <span className="text-xs text-muted">
              Page {resolvedPagination.currentPage} of {resolvedPagination.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handlePageChange(resolvedPagination.currentPage - 1)}
                disabled={resolvedPagination.currentPage <= 1}
                className="rounded border border-border px-3 py-1 text-xs hover:bg-background-dark disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(resolvedPagination.currentPage + 1)}
                disabled={resolvedPagination.currentPage >= resolvedPagination.totalPages}
                className="rounded border border-border px-3 py-1 text-xs hover:bg-background-dark disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
        <FilterModal
          showModal={showFilterModal}
          filters={filters}
          onClose={() => setShowFilterModal(false)}
          onApply={handleFilterApply}
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <div className="bg-background p-6">
        <Header
          headerTitle="Notifications"
          subTitle="Stay updated with your latest notifications"
        />
      </div>

      <div className="flex items-center justify-between px-6">
        <Button variant="secondary" onClick={() => setShowFilterModal(true)}>
          <Filter className="h-4 w-4" />
          {hasActiveFilters ? "Filters applied" : "Filter"}
        </Button>
      </div>

      <div className="flex-1 overflow-auto bg-background px-6 pb-6 pt-2">{listContent}</div>

      {notifications.length > 0 && (
        <div className="border-t border-border bg-background-light px-6 py-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-light">
              Showing{" "}
              <span className="font-medium text-text">
                {(resolvedPagination.currentPage - 1) * resolvedPagination.itemsPerPage + 1}
              </span>
              {" - "}
              <span className="font-medium text-text">
                {Math.min(
                  resolvedPagination.currentPage * resolvedPagination.itemsPerPage,
                  resolvedPagination.totalItems
                )}
              </span>{" "}
              of{" "}
              <span className="font-medium text-text">{resolvedPagination.totalItems}</span>
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handlePageChange(resolvedPagination.currentPage - 1)}
                disabled={resolvedPagination.currentPage <= 1}
                className="rounded border border-border px-3 py-1.5 text-sm hover:bg-background-dark disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(resolvedPagination.currentPage + 1)}
                disabled={resolvedPagination.currentPage >= resolvedPagination.totalPages}
                className="rounded border border-border px-3 py-1.5 text-sm hover:bg-background-dark disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      <FilterModal
        showModal={showFilterModal}
        filters={filters}
        onClose={() => setShowFilterModal(false)}
        onApply={handleFilterApply}
      />
    </div>
  );
}
