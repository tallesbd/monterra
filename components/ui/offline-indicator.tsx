import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Animated, StyleSheet } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { 
  getConnectionStatus, 
  addConnectionListener, 
  getSyncStatus,
  processSyncQueue 
} from "@/lib/offline-sync-service";

interface OfflineIndicatorProps {
  showPendingCount?: boolean;
  onPress?: () => void;
}

export function OfflineIndicator({ showPendingCount = true, onPress }: OfflineIndicatorProps) {
  const colors = useColors();
  const [isOnline, setIsOnline] = useState(getConnectionStatus());
  const [pendingItems, setPendingItems] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    // Listener de conexão
    const unsubscribe = addConnectionListener((online) => {
      setIsOnline(online);
      
      // Animação de fade quando muda o status
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.5,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    });

    // Atualizar contagem de itens pendentes
    const updatePendingCount = async () => {
      const status = await getSyncStatus();
      setPendingItems(status.pendingItems);
    };

    updatePendingCount();
    const interval = setInterval(updatePendingCount, 5000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [fadeAnim]);

  const handlePress = async () => {
    if (onPress) {
      onPress();
      return;
    }

    // Tentar sincronizar se online e houver itens pendentes
    if (isOnline && pendingItems > 0) {
      setIsSyncing(true);
      try {
        await processSyncQueue();
        const status = await getSyncStatus();
        setPendingItems(status.pendingItems);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // Não mostrar se online e sem itens pendentes
  if (isOnline && pendingItems === 0) {
    return null;
  }

  const backgroundColor = isOnline 
    ? (pendingItems > 0 ? colors.warning : colors.success)
    : colors.error;

  const statusText = isOnline
    ? (isSyncing ? "Sincronizando..." : `${pendingItems} pendente${pendingItems !== 1 ? "s" : ""}`)
    : "Modo Offline";

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.container,
          { backgroundColor },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.dot} />
        <Text style={styles.text}>{statusText}</Text>
        {showPendingCount && pendingItems > 0 && !isSyncing && (
          <View style={[styles.badge, { backgroundColor: colors.background }]}>
            <Text style={[styles.badgeText, { color: backgroundColor }]}>
              {pendingItems}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

// Componente de banner offline para telas
export function OfflineBanner() {
  const colors = useColors();
  const [isOnline, setIsOnline] = useState(getConnectionStatus());
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = addConnectionListener(setIsOnline);
    
    const updateLastSync = async () => {
      const status = await getSyncStatus();
      setLastSync(status.lastSync);
    };
    updateLastSync();

    return unsubscribe;
  }, []);

  if (isOnline) return null;

  const formatLastSync = () => {
    if (!lastSync) return "Nunca sincronizado";
    
    const date = new Date(lastSync);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Há poucos segundos";
    if (diffMins < 60) return `Há ${diffMins} minuto${diffMins !== 1 ? "s" : ""}`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Há ${diffHours} hora${diffHours !== 1 ? "s" : ""}`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `Há ${diffDays} dia${diffDays !== 1 ? "s" : ""}`;
  };

  return (
    <View style={[styles.banner, { backgroundColor: colors.error }]}>
      <View style={styles.bannerContent}>
        <Text style={styles.bannerTitle}>Sem conexão</Text>
        <Text style={styles.bannerSubtitle}>
          Última sincronização: {formatLastSync()}
        </Text>
      </View>
      <Text style={styles.bannerIcon}>📡</Text>
    </View>
  );
}

// Hook para usar status offline
export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(getConnectionStatus());
  const [pendingItems, setPendingItems] = useState(0);
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = addConnectionListener(setIsOnline);
    
    const updateStatus = async () => {
      const status = await getSyncStatus();
      setPendingItems(status.pendingItems);
      setLastSync(status.lastSync);
    };
    
    updateStatus();
    const interval = setInterval(updateStatus, 10000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  return { isOnline, pendingItems, lastSync };
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  pressed: {
    opacity: 0.8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  text: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  bannerSubtitle: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  bannerIcon: {
    fontSize: 24,
  },
});

export default OfflineIndicator;
