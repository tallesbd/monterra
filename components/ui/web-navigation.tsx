import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { useRouter, usePathname } from "expo-router";
import * as Haptics from "expo-haptics";
import { IconSymbol, IconSymbolName } from "./icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useResponsive } from "./responsive-layout";

interface NavItem {
  icon: IconSymbolName;
  label: string;
  route: string;
}

interface WebNavigationProps {
  items: NavItem[];
  title?: string;
}

export function WebSidebar({ items, title = "ManualLuxo" }: WebNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const colors = useColors();
  const { isDesktop } = useResponsive();

  if (!isDesktop || Platform.OS !== "web") {
    return null;
  }

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <View style={[styles.sidebar, { backgroundColor: colors.surface, borderRightColor: colors.border }]}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <View style={[styles.logoIcon, { backgroundColor: colors.primary }]}>
          <IconSymbol name="building.2.fill" size={24} color="#FFFFFF" />
        </View>
        <Text style={[styles.logoText, { color: colors.foreground }]}>{title}</Text>
      </View>

      {/* Navigation Items */}
      <View style={styles.navItems}>
        {items.map((item) => {
          const isActive = pathname === item.route || pathname.startsWith(item.route + "/");
          return (
            <Pressable
              key={item.route}
              onPress={() => {
                handleHaptic();
                router.push(item.route as any);
              }}
              style={({ pressed, hovered }) => [
                styles.navItem,
                isActive && { backgroundColor: colors.primary + "15" },
                hovered && !isActive && { backgroundColor: colors.surface },
                pressed && { opacity: 0.8 },
              ]}
            >
              <IconSymbol
                name={item.icon}
                size={20}
                color={isActive ? colors.primary : colors.muted}
              />
              <Text
                style={[
                  styles.navLabel,
                  { color: isActive ? colors.primary : colors.foreground },
                  isActive && { fontWeight: "600" },
                ]}
              >
                {item.label}
              </Text>
              {isActive && (
                <View style={[styles.activeIndicator, { backgroundColor: colors.primary }]} />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Text style={[styles.footerText, { color: colors.muted }]}>
          ManualLuxo v6.0
        </Text>
        <Text style={[styles.footerSubtext, { color: colors.muted }]}>
          © 2024 ManualLuxo SaaS
        </Text>
      </View>
    </View>
  );
}

export function WebHeader({ title }: { title: string }) {
  const colors = useColors();
  const { isDesktop } = useResponsive();

  if (!isDesktop || Platform.OS !== "web") {
    return null;
  }

  return (
    <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <Text style={[styles.headerTitle, { color: colors.foreground }]}>{title}</Text>
      <View style={styles.headerActions}>
        <Pressable style={[styles.headerButton, { backgroundColor: colors.surface }]}>
          <IconSymbol name="bell.fill" size={20} color={colors.muted} />
        </Pressable>
        <Pressable style={[styles.headerButton, { backgroundColor: colors.surface }]}>
          <IconSymbol name="person.fill" size={20} color={colors.muted} />
        </Pressable>
      </View>
    </View>
  );
}

export function WebBreadcrumb({ items }: { items: { label: string; route?: string }[] }) {
  const router = useRouter();
  const colors = useColors();
  const { isDesktop } = useResponsive();

  if (!isDesktop || Platform.OS !== "web") {
    return null;
  }

  return (
    <View style={styles.breadcrumb}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <IconSymbol name="chevron.right" size={12} color={colors.muted} style={styles.breadcrumbSeparator} />
          )}
          {item.route ? (
            <Pressable onPress={() => router.push(item.route as any)}>
              <Text style={[styles.breadcrumbLink, { color: colors.primary }]}>{item.label}</Text>
            </Pressable>
          ) : (
            <Text style={[styles.breadcrumbText, { color: colors.foreground }]}>{item.label}</Text>
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 260,
    height: "100%",
    borderRightWidth: 1,
    paddingVertical: 16,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 20,
    fontWeight: "700",
  },
  navItems: {
    flex: 1,
    paddingHorizontal: 8,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 4,
    gap: 12,
    position: "relative",
  },
  navLabel: {
    fontSize: 14,
    flex: 1,
  },
  activeIndicator: {
    position: "absolute",
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderRadius: 2,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 12,
    fontWeight: "500",
  },
  footerSubtext: {
    fontSize: 10,
    marginTop: 2,
  },
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  breadcrumbSeparator: {
    marginHorizontal: 8,
  },
  breadcrumbLink: {
    fontSize: 13,
  },
  breadcrumbText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
