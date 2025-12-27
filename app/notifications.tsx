import { ScrollView, Text, View, TouchableOpacity, Platform } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos de notificação
type NotificationType = "ticket" | "maintenance" | "document" | "alert" | "info";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  date: string;
  time: string;
  read: boolean;
  actionUrl?: string;
}

const NOTIFICATION_CONFIG: Record<NotificationType, { icon: IconSymbolName; color: string }> = {
  ticket: { icon: "wrench.and.screwdriver.fill", color: "warning" },
  maintenance: { icon: "calendar", color: "primary" },
  document: { icon: "doc.fill", color: "accent" },
  alert: { icon: "exclamationmark.triangle.fill", color: "error" },
  info: { icon: "info.circle.fill", color: "muted" },
};

// Dados de demonstração
const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "ticket",
    title: "Ticket #127 resolvido",
    message: "O reparo da torneira da cozinha foi concluído. Por favor, aprove o serviço.",
    date: "Hoje",
    time: "14:32",
    read: false,
    actionUrl: "/ticket/127",
  },
  {
    id: "2",
    type: "maintenance",
    title: "Manutenção programada",
    message: "Lembrete: Manutenção do ar-condicionado em 5 dias.",
    date: "Hoje",
    time: "09:00",
    read: false,
  },
  {
    id: "3",
    type: "alert",
    title: "Garantia próxima do vencimento",
    message: "A garantia do piso laminado vence em 30 dias.",
    date: "Ontem",
    time: "16:45",
    read: true,
  },
  {
    id: "4",
    type: "document",
    title: "Manual atualizado",
    message: "O Manual de Hidráulica foi atualizado para a versão 2.1.0.",
    date: "22 Dez",
    time: "10:30",
    read: true,
  },
  {
    id: "5",
    type: "info",
    title: "Bem-vindo ao Manual Deluxe",
    message: "Obrigado por usar o Manual Deluxe. Explore os manuais do seu imóvel.",
    date: "20 Dez",
    time: "11:00",
    read: true,
  },
];

export default function NotificationsScreen() {
  const colors = useColors();
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    handleHaptic();
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleNotificationPress = (notification: Notification) => {
    handleHaptic();
    markAsRead(notification.id);
    
    if (notification.actionUrl) {
      router.push(notification.actionUrl as any);
    }
  };

  const getColorValue = (colorName: string) => {
    const colorMap: Record<string, string> = {
      primary: colors.primary,
      warning: colors.warning,
      success: colors.success,
      accent: colors.accent,
      muted: colors.muted,
      error: colors.error,
    };
    return colorMap[colorName] || colors.primary;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const renderNotification = (notification: Notification) => {
    const config = NOTIFICATION_CONFIG[notification.type];

    return (
      <TouchableOpacity
        key={notification.id}
        className={`flex-row p-4 border-b border-border ${!notification.read ? "bg-primary/5" : ""}`}
        activeOpacity={0.7}
        onPress={() => handleNotificationPress(notification)}
      >
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: `${getColorValue(config.color)}20` }}
        >
          <IconSymbol name={config.icon} size={18} color={getColorValue(config.color)} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <Text className={`text-sm ${!notification.read ? "font-semibold" : "font-medium"} text-foreground flex-1 mr-2`}>
              {notification.title}
            </Text>
            {!notification.read && (
              <View className="w-2 h-2 rounded-full bg-primary" />
            )}
          </View>
          <Text className="text-sm text-muted mb-2" numberOfLines={2}>
            {notification.message}
          </Text>
          <View className="flex-row items-center">
            <Text className="text-xs text-muted">{notification.date}</Text>
            <Text className="text-xs text-muted mx-1">•</Text>
            <Text className="text-xs text-muted">{notification.time}</Text>
          </View>
        </View>
        {notification.actionUrl && (
          <IconSymbol name="chevron.right" size={16} color={colors.muted} style={{ marginTop: 12 }} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-border">
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center mr-3"
          onPress={() => {
            handleHaptic();
            router.back();
          }}
        >
          <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground">Notificações</Text>
          {unreadCount > 0 && (
            <Text className="text-xs text-muted">{unreadCount} não lida(s)</Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllAsRead}>
            <Text className="text-sm font-medium text-primary">Marcar todas</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notifications List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {notifications.length > 0 ? (
          notifications.map(renderNotification)
        ) : (
          <View className="items-center py-16">
            <IconSymbol name="bell.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhuma notificação</Text>
            <Text className="text-sm text-muted mt-1">Você está em dia!</Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
