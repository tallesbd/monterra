import { View, Text } from "react-native";
import { cn } from "@/lib/utils";

type StatusType = "success" | "warning" | "error" | "info" | "pending";

interface StatusBadgeProps {
  status: StatusType;
  label: string;
  size?: "sm" | "md";
}

const STATUS_STYLES: Record<StatusType, { bg: string; text: string }> = {
  success: { bg: "bg-success/10", text: "text-success" },
  warning: { bg: "bg-warning/10", text: "text-warning" },
  error: { bg: "bg-error/10", text: "text-error" },
  info: { bg: "bg-accent/10", text: "text-accent" },
  pending: { bg: "bg-muted/10", text: "text-muted" },
};

export function StatusBadge({ status, label, size = "sm" }: StatusBadgeProps) {
  const styles = STATUS_STYLES[status];
  
  return (
    <View
      className={cn(
        "rounded-full",
        styles.bg,
        size === "sm" ? "px-2 py-0.5" : "px-3 py-1"
      )}
    >
      <Text
        className={cn(
          "font-medium",
          styles.text,
          size === "sm" ? "text-xs" : "text-sm"
        )}
      >
        {label}
      </Text>
    </View>
  );
}
