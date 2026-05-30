import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Platform } from "react-native";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 62 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.muted,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          letterSpacing: 0.5,
        },
      }}
    >
      {/* ── Dashboard ── */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="house.fill" color={color} />
              {focused && (
                <View style={{
                  position: "absolute", bottom: -8, width: 4, height: 4,
                  borderRadius: 2, backgroundColor: color,
                }} />
              )}
            </View>
          ),
        }}
      />

      {/* ── Monterra Codex — Layer 01 ── */}
      <Tabs.Screen
        name="codex"
        options={{
          title: "Codex",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="book.fill" color={color} />
              {focused && (
                <View style={{
                  position: "absolute", bottom: -8, width: 4, height: 4,
                  borderRadius: 2, backgroundColor: color,
                }} />
              )}
            </View>
          ),
        }}
      />

      {/* ── Monterra Custos — Layer 02 ── */}
      <Tabs.Screen
        name="custos"
        options={{
          title: "Custos",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="wrench.and.screwdriver.fill" color={color} />
              {focused && (
                <View style={{
                  position: "absolute", bottom: -8, width: 4, height: 4,
                  borderRadius: 2, backgroundColor: color,
                }} />
              )}
            </View>
          ),
        }}
      />

      {/* ── Monterra Privatum — Layer 03 ── */}
      <Tabs.Screen
        name="privatum"
        options={{
          title: "Privatum",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="star.fill" color={color} />
              {focused && (
                <View style={{
                  position: "absolute", bottom: -8, width: 4, height: 4,
                  borderRadius: 2, backgroundColor: color,
                }} />
              )}
            </View>
          ),
        }}
      />

      {/* ── Perfil ── */}
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="person.fill" color={color} />
              {focused && (
                <View style={{
                  position: "absolute", bottom: -8, width: 4, height: 4,
                  borderRadius: 2, backgroundColor: color,
                }} />
              )}
            </View>
          ),
        }}
      />

      {/* ── Hidden: Assistente IA (accessible via push) ── */}
      <Tabs.Screen name="assistente" options={{ href: null }} />

      {/* ── Hidden legacy routes ── */}
      <Tabs.Screen name="manual" options={{ href: null }} />
      <Tabs.Screen name="assistencia" options={{ href: null }} />
      <Tabs.Screen name="concierge" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="manuals" options={{ href: null }} />
      <Tabs.Screen name="tickets" options={{ href: null }} />
      <Tabs.Screen name="dossier" options={{ href: null }} />
    </Tabs>
  );
}
