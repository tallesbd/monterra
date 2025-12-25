import React from "react";
import {
  View,
  Platform,
  Dimensions,
  StyleSheet,
  ViewStyle,
} from "react-native";

const { width } = Dimensions.get("window");

export const isWeb = Platform.OS === "web";
export const isMobile = Platform.OS === "ios" || Platform.OS === "android";

// Breakpoints
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
};

export const useResponsive = () => {
  const [screenWidth, setScreenWidth] = React.useState(width);

  React.useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenWidth(window.width);
    });
    return () => subscription.remove();
  }, []);

  return {
    screenWidth,
    isMobile: screenWidth < breakpoints.md,
    isTablet: screenWidth >= breakpoints.md && screenWidth < breakpoints.lg,
    isDesktop: screenWidth >= breakpoints.lg,
    isLargeDesktop: screenWidth >= breakpoints.xl,
  };
};

interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: number;
  style?: ViewStyle;
  className?: string;
}

export function ResponsiveContainer({
  children,
  maxWidth = 1200,
  style,
}: ResponsiveContainerProps) {
  const { isDesktop } = useResponsive();

  return (
    <View
      style={[
        styles.container,
        isDesktop && isWeb && { maxWidth, alignSelf: "center", width: "100%" },
        style,
      ]}
    >
      {children}
    </View>
  );
}

interface ResponsiveGridProps {
  children: React.ReactNode;
  columns?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
  };
  gap?: number;
  style?: ViewStyle;
}

export function ResponsiveGrid({
  children,
  columns = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 16,
  style,
}: ResponsiveGridProps) {
  const { isMobile, isTablet, isDesktop } = useResponsive();

  const getColumns = () => {
    if (isDesktop) return columns.desktop || 3;
    if (isTablet) return columns.tablet || 2;
    return columns.mobile || 1;
  };

  const numColumns = getColumns();

  return (
    <View
      style={[
        styles.grid,
        {
          flexDirection: "row",
          flexWrap: "wrap",
          marginHorizontal: -gap / 2,
        },
        style,
      ]}
    >
      {React.Children.map(children, (child, index) => (
        <View
          key={index}
          style={{
            width: `${100 / numColumns}%`,
            paddingHorizontal: gap / 2,
            marginBottom: gap,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}

interface ResponsiveSidebarLayoutProps {
  sidebar: React.ReactNode;
  content: React.ReactNode;
  sidebarWidth?: number;
  showSidebarOnMobile?: boolean;
}

export function ResponsiveSidebarLayout({
  sidebar,
  content,
  sidebarWidth = 280,
  showSidebarOnMobile = false,
}: ResponsiveSidebarLayoutProps) {
  const { isMobile } = useResponsive();

  if (isMobile && !showSidebarOnMobile) {
    return <View style={styles.container}>{content}</View>;
  }

  return (
    <View style={styles.sidebarLayout}>
      <View style={[styles.sidebar, { width: sidebarWidth }]}>{sidebar}</View>
      <View style={styles.mainContent}>{content}</View>
    </View>
  );
}

interface HideOnMobileProps {
  children: React.ReactNode;
}

export function HideOnMobile({ children }: HideOnMobileProps) {
  const { isMobile } = useResponsive();
  if (isMobile) return null;
  return <>{children}</>;
}

interface ShowOnMobileProps {
  children: React.ReactNode;
}

export function ShowOnMobile({ children }: ShowOnMobileProps) {
  const { isMobile } = useResponsive();
  if (!isMobile) return null;
  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  grid: {
    flex: 1,
  },
  sidebarLayout: {
    flex: 1,
    flexDirection: "row",
  },
  sidebar: {
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
  },
  mainContent: {
    flex: 1,
  },
});
