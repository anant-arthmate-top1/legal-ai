import { NotificationData } from "./types";
import { Bell } from "lucide-react";

interface NotificationItemProps {
  notification: NotificationData;
  formatDateTime: (dateString: string) => string;
  onClick?: (notification: NotificationData) => void;
  compact?: boolean;
}

export function NotificationItem({
  notification,
  formatDateTime,
  onClick,
  compact = false,
}: NotificationItemProps) {
  const getTitle = (message: string) => {
    const lines = message.split('\n');
    return lines[0] || 'Notification';
  };

  const getDescription = (message: string) => {
    const lines = message.split('\n');
    return lines.slice(1).join('\n') || '';
  };

  const capitalizeFirst = (str?: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const isClickable = Boolean(onClick);

  return (
    <div
      className={`bg-background-light border-b transition-colors ${
        isClickable ? "hover:bg-background-dark cursor-pointer" : "hover:bg-background-dark"
      }`}
      onClick={() => onClick?.(notification)}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (!isClickable) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.(notification);
        }
      }}
    >
      <div className={compact ? "px-3 py-2.5" : "px-4 py-3"}>
        <div className="flex items-start gap-3">
          <div
            className={`flex shrink-0 items-center justify-center rounded-lg bg-info-light ${
              compact ? "h-7 w-7" : "h-8 w-8"
            }`}
          >
            <Bell className={compact ? "h-3.5 w-3.5 text-info" : "h-4 w-4 text-info"} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className={`font-medium text-text ${compact ? "text-sm" : ""}`}>
              {getTitle(notification.message || "")}
            </h3>
            {!compact && getDescription(notification.message || "") && (
              <p className="mt-1 text-sm text-text-light">
                {getDescription(notification.message || "")}
              </p>
            )}

            <div
              className={`flex flex-wrap items-center gap-2 text-xs ${
                compact ? "mt-1" : "mt-2 gap-4"
              }`}
            >
              {notification.dairy_number && (
                <span className="text-muted">
                  Diary: {notification.dairy_number}
                </span>
              )}
              {notification.method && (
                <span className="text-muted">
                  Method: {capitalizeFirst(notification.method)}
                </span>
              )}
              <time className="text-muted">
                {formatDateTime(notification.created_at)}
              </time>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 