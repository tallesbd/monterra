import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View, Text } from "react-native";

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
          letterSpacing: 0.3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="house.fill" color={color} />
              {focused && (
                <View style={{ position: "absolute", bottom: -8, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="manual"
        options={{
          title: "Manual Vivo",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="book.fill" color={color} />
              {focused && (
                <View style={{ position: "absolute", bottom: -8, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="assistencia"
        options={{
          title: "Assistência",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="wrench.and.screwdriver.fill" color={color} />
              {focused && (
                <View style={{ position: "absolute", bottom: -8, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="concierge"
        options={{
          title: "Concierge",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="star.fill" color={color} />
              {focused && (
                <View style={{ position: "absolute", bottom: -8, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <IconSymbol size={24} name="person.fill" color={color} />
              {focused && (
                <View style={{ position: "absolute", bottom: -8, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
              )}
            </View>
          ),
        }}
      />
      {/* Hidden tabs - keep route accessible */}
      <Tabs.Screen name="manuals" options={{ href: null }} />
      <Tabs.Screen name="tickets" options={{ href: null }} />
      <Tabs.Screen name="dossier" options={{ href: null }} />
    </Tabs>
  );
}
