import { TouchableOpacity, Text, View, ActivityIndicator, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { cn } from "@/lib/utils";
import { IconSymbol, IconSymbolName } from "./icon-symbol";
import { useColors } from "@/hooks/use-colors";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconSymbolName;
  iconPosition?: "left" | "right";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  onPress?: () => void;
  className?: string;
}

const VARIANT_STYLES: Record<ButtonVariant, { container: string; text: string }> = {
  primary: {
    container: "bg-primary",
    text: "text-white",
  },
  secondary: {
    container: "bg-surface border border-border",
    text: "text-foreground",
  },
  outline: {
    container: "bg-transparent border border-primary",
    text: "text-primary",
  },
  ghost: {
    container: "bg-transparent",
    text: "text-primary",
  },
  danger: {
    container: "bg-error",
    text: "text-white",
  },
};

const SIZE_STYLES: Record<ButtonSize, { container: string; text: string; icon: number }> = {
  sm: {
    container: "px-3 py-2 rounded-lg",
    text: "text-sm",
    icon: 16,
  },
  md: {
    container: "px-4 py-3 rounded-xl",
    text: "text-base",
    icon: 18,
  },
  lg: {
    container: "px-6 py-4 rounded-xl",
    text: "text-lg",
    icon: 20,
  },
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  fullWidth = false,
  onPress,
  className,
}: ButtonProps) {
  const colors = useColors();
  const variantStyle = VARIANT_STYLES[variant];
  const sizeStyle = SIZE_STYLES[size];

  const handlePress = () => {
    if (disabled || loading) return;
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    onPress?.();
  };

  const getIconColor = () => {
    if (variant === "primary" || variant === "danger") return "#FFFFFF";
    if (variant === "outline" || variant === "ghost") return colors.primary;
    return colors.foreground;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled || loading}
      className={cn(
        "flex-row items-center justify-center",
        variantStyle.container,
        sizeStyle.container,
        fullWidth && "w-full",
        disabled && "opacity-50",
        className
      )}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "primary" || variant === "danger" ? "#FFFFFF" : colors.primary}
        />
      ) : (
        <>
          {icon && iconPosition === "left" && (
            <IconSymbol
              name={icon}
              size={sizeStyle.icon}
              color={getIconColor()}
              style={{ marginRight: 8 }}
            />
          )}
          <Text className={cn("font-semibold", variantStyle.text, sizeStyle.text)}>
            {children}
          </Text>
          {icon && iconPosition === "right" && (
            <IconSymbol
              name={icon}
              size={sizeStyle.icon}
              color={getIconColor()}
              style={{ marginLeft: 8 }}
            />
          )}
        </>
      )}
    </TouchableOpacity>
  );
}
