import { View, TouchableOpacity, type ViewProps } from "react-native";
import { cn } from "@/lib/utils";

interface CardProps extends ViewProps {
  variant?: "default" | "elevated" | "outlined";
  pressable?: boolean;
  onPress?: () => void;
}

export function Card({
  children,
  className,
  variant = "default",
  pressable = false,
  onPress,
  ...props
}: CardProps) {
  const baseStyles = "rounded-xl";
  
  const variantStyles = {
    default: "bg-surface border border-border",
    elevated: "bg-surface shadow-sm",
    outlined: "bg-transparent border border-border",
  };

  const content = (
    <View
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </View>
  );

  if (pressable && onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

interface CardHeaderProps extends ViewProps {}

export function CardHeader({ children, className, ...props }: CardHeaderProps) {
  return (
    <View className={cn("p-4 pb-2", className)} {...props}>
      {children}
    </View>
  );
}

interface CardContentProps extends ViewProps {}

export function CardContent({ children, className, ...props }: CardContentProps) {
  return (
    <View className={cn("p-4 pt-2", className)} {...props}>
      {children}
    </View>
  );
}

interface CardFooterProps extends ViewProps {}

export function CardFooter({ children, className, ...props }: CardFooterProps) {
  return (
    <View className={cn("p-4 pt-2 border-t border-border", className)} {...props}>
      {children}
    </View>
  );
}
