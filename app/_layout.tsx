import "@/global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { Platform } from "react-native";
import "@/lib/_core/nativewind-pressable";
import { ThemeProvider } from "@/lib/theme-provider";
import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import type { EdgeInsets, Metrics, Rect } from "react-native-safe-area-context";

import { trpc, createTRPCClient } from "@/lib/trpc";
import { initManusRuntime, subscribeSafeAreaInsets } from "@/lib/_core/manus-runtime";
import { UserProfileProvider } from "@/lib/user-profile-context";
import { AuthProvider } from "@/lib/auth-context";

const DEFAULT_WEB_INSETS: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const DEFAULT_WEB_FRAME: Rect = { x: 0, y: 0, width: 0, height: 0 };

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const initialInsets = initialWindowMetrics?.insets ?? DEFAULT_WEB_INSETS;
  const initialFrame = initialWindowMetrics?.frame ?? DEFAULT_WEB_FRAME;

  const [insets, setInsets] = useState<EdgeInsets>(initialInsets);
  const [frame, setFrame] = useState<Rect>(initialFrame);

  // Initialize Manus runtime for cookie injection from parent container
  useEffect(() => {
    initManusRuntime();
  }, []);

  const handleSafeAreaUpdate = useCallback((metrics: Metrics) => {
    setInsets(metrics.insets);
    setFrame(metrics.frame);
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const unsubscribe = subscribeSafeAreaInsets(handleSafeAreaUpdate);
    return () => unsubscribe();
  }, [handleSafeAreaUpdate]);

  // Create clients once and reuse them
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Disable automatic refetching on window focus for mobile
            refetchOnWindowFocus: false,
            // Retry failed requests once
            retry: 1,
          },
        },
      }),
  );
  const [trpcClient] = useState(() => createTRPCClient());

  // Ensure minimum 8px padding for top and bottom on mobile
  const providerInitialMetrics = useMemo(() => {
    const metrics = initialWindowMetrics ?? { insets: initialInsets, frame: initialFrame };
    return {
      ...metrics,
      insets: {
        ...metrics.insets,
        top: Math.max(metrics.insets.top, 16),
        bottom: Math.max(metrics.insets.bottom, 12),
      },
    };
  }, [initialInsets, initialFrame]);

  const content = (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <UserProfileProvider>
              {/* Default to hiding native headers so raw route segments don't appear (e.g. "(tabs)", "products/[id]"). */}
              {/* If a screen needs the native header, explicitly enable it and set a human title via Stack.Screen options. */}
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="(tabs)/assistente" options={{ presentation: "modal", headerShown: false }} />
                <Stack.Screen name="(tabs)/codex" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)/custos" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)/privatum" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)/perfil" options={{ headerShown: false }} />
                <Stack.Screen name="(technician)" />
                <Stack.Screen name="(manager)" />
                <Stack.Screen name="(builder)" />
                <Stack.Screen name="select-profile" />
                <Stack.Screen name="login" />
                <Stack.Screen name="oauth/callback" />
                <Stack.Screen name="manual/[id]" />
                <Stack.Screen name="ticket/[id]" />
                <Stack.Screen name="dossier/[id]" />
                <Stack.Screen name="notifications" />
                <Stack.Screen name="settings/notifications" />
                <Stack.Screen name="technician/new-inspection" />
                <Stack.Screen name="technician/new-asbuilt" />
                <Stack.Screen name="technician/new-pathology" />
                <Stack.Screen name="technician/ticket/[id]" />
                <Stack.Screen name="technician/asbuilt/[id]" />
                <Stack.Screen name="technician/pathology/[id]" />
                <Stack.Screen name="technician/maintenance" />
                <Stack.Screen name="technician/calendar" />
                <Stack.Screen name="technician/reports" />
                <Stack.Screen name="technician/checklists" />
                <Stack.Screen name="technician/checklist/start" />
                <Stack.Screen name="technician/checklist/execute" />
                <Stack.Screen name="technician/checklist/signature" />
                <Stack.Screen name="technician/analytics" />
                <Stack.Screen name="settings/certificates" />
                <Stack.Screen name="settings/whatsapp" />
                <Stack.Screen name="builder/new-phase" />
                <Stack.Screen name="builder/new-warranty" />
                <Stack.Screen name="builder/new-invoice" />
              </Stack>
              <StatusBar style="auto" />
            </UserProfileProvider>
          </AuthProvider>
        </QueryClientProvider>
      </trpc.Provider>
    </GestureHandlerRootView>
  );

  const shouldOverrideSafeArea = Platform.OS === "web";

  if (shouldOverrideSafeArea) {
    return (
      <ThemeProvider>
        <SafeAreaProvider initialMetrics={providerInitialMetrics}>
          <SafeAreaFrameContext.Provider value={frame}>
            <SafeAreaInsetsContext.Provider value={insets}>
              {content}
            </SafeAreaInsetsContext.Provider>
          </SafeAreaFrameContext.Provider>
        </SafeAreaProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <SafeAreaProvider initialMetrics={providerInitialMetrics}>{content}</SafeAreaProvider>
    </ThemeProvider>
  );
}
