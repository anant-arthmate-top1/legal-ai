import { useCallback, useEffect, useState } from "react";
import { NotificationData, NotificationFilters, PaginationData } from "./types";

const DEFAULT_PAGINATION: PaginationData = {
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  itemsPerPage: 10,
};

type UseNotificationsOptions = {
  limit?: number;
  enabled?: boolean;
};

export function useNotifications(
  filters: NotificationFilters = {},
  pagination: PaginationData = DEFAULT_PAGINATION,
  options: UseNotificationsOptions = {}
) {
  const { limit = pagination.itemsPerPage, enabled = true } = options;
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resolvedPagination, setResolvedPagination] = useState(pagination);

  const fetchNotifications = useCallback(async () => {
    if (!enabled) return;

    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("page", pagination.currentPage.toString());
      queryParams.append("limit", limit.toString());

      if (filters.method?.trim()) {
        queryParams.append("method", filters.method);
      }
      if (filters.dateFrom?.trim()) {
        queryParams.append("dateFrom", filters.dateFrom);
      }
      if (filters.dateTo?.trim()) {
        queryParams.append("dateTo", filters.dateTo);
      }

      const response = await fetch(`/api/notifications?${queryParams.toString()}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch notifications");
      }

      setNotifications(data.data || []);
      setResolvedPagination((prev) => ({
        ...prev,
        totalItems: data.pagination?.totalItems || 0,
        totalPages: data.pagination?.totalPages || 1,
        currentPage: data.pagination?.currentPage || 1,
        itemsPerPage: limit,
      }));
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setNotifications([]);
      setResolvedPagination((prev) => ({
        ...prev,
        totalItems: 0,
        totalPages: 1,
      }));
    } finally {
      setIsLoading(false);
    }
  }, [enabled, filters, limit, pagination.currentPage]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return {
    notifications,
    isLoading,
    pagination: resolvedPagination,
    refetch: fetchNotifications,
  };
}

export function formatNotificationDateTime(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
