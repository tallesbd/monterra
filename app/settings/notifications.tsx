import { ScrollView, Text, View, TouchableOpacity, Switch, Platform, Alert } from "react-native";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { 
  pushNotificationService, 
  NotificationPreferences 
} from "@/lib/push-notifications";

interface NotificationSetting {
  id: keyof NotificationPreferences;
  title: string;
  description: string;
  icon: IconSymbolName;
  color: string;
}

const NOTIFICATION_SETTINGS: NotificationSetting[] = [
  {
    id: "maintenanceReminders",
    title: "Lembretes de Manutenção",
    description: "Receba alertas sobre manutenções programadas",
    icon: "calendar",
    color: "primary",
  },
  {
    id: "ticketUpdates",
    title: "Atualizações de Tickets",
    description: "Notificações sobre status de tickets",
    icon: "ticket.fill",
    color: "accent",
  },
  {
    id: "pathologyAlerts",
    title: "Alertas de Patologias",
    description: "Avisos sobre novas patologias identificadas",
    icon: "exclamationmark.triangle.fill",
    color: "error",
  },
  {
    id: "asbuiltApprovals",
    title: "Aprovações As-Built",
    description: "Notificações de aprovação de registros",
    icon: "checkmark.seal.fill",
    color: "success",
  },
  {
    id: "warrantyExpiring",
    title: "Vencimento de Garantias",
    description: "Alertas sobre garantias próximas do vencimento",
    icon: "clock.fill",
    color: "warning",
  },
];

export default function NotificationSettingsScreen() {
  const colors = useColors();
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pushToken, setPushToken] = useState<string | null>(null);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    setIsLoading(true);
    try {
      const prefs = await pushNotificationService.loadPreferences();
      setPreferences(prefs);
      
      // Inicializar serviço e obter token
      const token = await pushNotificationService.initialize();
      setPushToken(token);
    } catch (error) {
      console.error("Erro ao carregar preferências:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreference = async (key: keyof NotificationPreferences, value: boolean) => {
    handleHaptic();
    
    if (!preferences) return;

    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    
    await pushNotificationService.savePreferences({ [key]: value });
  };

  const toggleMasterSwitch = async (enabled: boolean) => {
    handleHaptic();
    
    if (!preferences) return;

    if (!enabled) {
      Alert.alert(
        "Desativar Notificações",
        "Você não receberá mais alertas sobre manutenções, tickets e patologias. Deseja continuar?",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Desativar",
            style: "destructive",
            onPress: async () => {
              const newPreferences = { ...preferences, enabled: false };
              setPreferences(newPreferences);
              await pushNotificationService.savePreferences({ enabled: false });
            },
          },
        ]
      );
    } else {
      const newPreferences = { ...preferences, enabled: true };
      setPreferences(newPreferences);
      await pushNotificationService.savePreferences({ enabled: true });
    }
  };

  const toggleQuietHours = async (enabled: boolean) => {
    handleHaptic();
    
    if (!preferences) return;

    const newPreferences = { ...preferences, quietHoursEnabled: enabled };
    setPreferences(newPreferences);
    await pushNotificationService.savePreferences({ quietHoursEnabled: enabled });
  };

  const testNotification = async () => {
    handleHaptic();
    
    try {
      await pushNotificationService.sendLocalNotification({
        type: "general",
        title: "Teste de Notificação",
        body: "Se você está vendo isso, as notificações estão funcionando!",
      });
      
      Alert.alert("Sucesso", "Notificação de teste enviada!");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível enviar a notificação de teste.");
    }
  };

  if (isLoading || !preferences) {
    return (
      <ScreenContainer edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={["top", "left", "right"]}>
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
          <Text className="text-xs text-muted">Configurar alertas e lembretes</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* Master Switch */}
        <View className="bg-surface rounded-xl p-4 border border-border mb-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 mr-4">
              <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                <IconSymbol name="bell.fill" size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">Notificações Push</Text>
                <Text className="text-xs text-muted">Ativar ou desativar todas as notificações</Text>
              </View>
            </View>
            <Switch
              value={preferences.enabled}
              onValueChange={toggleMasterSwitch}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={preferences.enabled ? "#fff" : "#f4f3f4"}
            />
          </View>
        </View>

        {/* Push Token Info */}
        {pushToken && (
          <View className="bg-success/10 rounded-xl p-3 border border-success/20 mb-4">
            <View className="flex-row items-center">
              <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
              <Text className="text-xs text-success ml-2">Dispositivo registrado para notificações</Text>
            </View>
          </View>
        )}

        {!pushToken && (
          <View className="bg-warning/10 rounded-xl p-3 border border-warning/20 mb-4">
            <View className="flex-row items-center">
              <IconSymbol name="exclamationmark.triangle.fill" size={16} color={colors.warning} />
              <Text className="text-xs text-warning ml-2">
                Notificações push requerem dispositivo físico
              </Text>
            </View>
          </View>
        )}

        {/* Notification Types */}
        <Text className="text-sm font-medium text-foreground mb-3">Tipos de Notificação</Text>
        <View className="bg-surface rounded-xl border border-border mb-4">
          {NOTIFICATION_SETTINGS.map((setting, index) => (
            <View
              key={setting.id}
              className={`flex-row items-center justify-between p-4 ${
                index < NOTIFICATION_SETTINGS.length - 1 ? "border-b border-border" : ""
              }`}
            >
              <View className="flex-row items-center flex-1 mr-4">
                <View
                  className="w-9 h-9 rounded-lg items-center justify-center mr-3"
                  style={{ backgroundColor: `${getColorValue(setting.color)}20` }}
                >
                  <IconSymbol name={setting.icon} size={18} color={getColorValue(setting.color)} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-foreground">{setting.title}</Text>
                  <Text className="text-xs text-muted">{setting.description}</Text>
                </View>
              </View>
              <Switch
                value={preferences[setting.id] as boolean}
                onValueChange={(value) => updatePreference(setting.id, value)}
                disabled={!preferences.enabled}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={preferences[setting.id] ? "#fff" : "#f4f3f4"}
              />
            </View>
          ))}
        </View>

        {/* Quiet Hours */}
        <Text className="text-sm font-medium text-foreground mb-3">Horário de Silêncio</Text>
        <View className="bg-surface rounded-xl border border-border mb-4">
          <View className="flex-row items-center justify-between p-4 border-b border-border">
            <View className="flex-row items-center flex-1 mr-4">
              <View className="w-9 h-9 rounded-lg bg-muted/20 items-center justify-center mr-3">
                <IconSymbol name="moon.fill" size={18} color={colors.muted} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">Ativar Horário de Silêncio</Text>
                <Text className="text-xs text-muted">Silenciar notificações durante a noite</Text>
              </View>
            </View>
            <Switch
              value={preferences.quietHoursEnabled}
              onValueChange={toggleQuietHours}
              disabled={!preferences.enabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={preferences.quietHoursEnabled ? "#fff" : "#f4f3f4"}
            />
          </View>

          {preferences.quietHoursEnabled && (
            <View className="p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 mr-4">
                  <Text className="text-sm text-foreground">Início</Text>
                  <Text className="text-xs text-muted">Horário de início do silêncio</Text>
                </View>
                <View className="bg-background rounded-lg px-4 py-2 border border-border">
                  <Text className="text-sm font-medium text-foreground">
                    {preferences.quietHoursStart}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between mt-3">
                <View className="flex-1 mr-4">
                  <Text className="text-sm text-foreground">Fim</Text>
                  <Text className="text-xs text-muted">Horário de fim do silêncio</Text>
                </View>
                <View className="bg-background rounded-lg px-4 py-2 border border-border">
                  <Text className="text-sm font-medium text-foreground">
                    {preferences.quietHoursEnd}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Test Notification */}
        <TouchableOpacity
          className="bg-primary rounded-xl p-4 items-center mb-4"
          activeOpacity={0.8}
          onPress={testNotification}
          disabled={!preferences.enabled}
          style={{ opacity: preferences.enabled ? 1 : 0.5 }}
        >
          <View className="flex-row items-center">
            <IconSymbol name="bell.badge.fill" size={20} color="#fff" />
            <Text className="text-base font-semibold text-white ml-2">
              Enviar Notificação de Teste
            </Text>
          </View>
        </TouchableOpacity>

        {/* Info */}
        <View className="bg-surface rounded-xl border border-border p-4">
          <Text className="text-sm font-medium text-foreground mb-2">Sobre as Notificações</Text>
          <Text className="text-xs text-muted leading-relaxed">
            As notificações push permitem que você receba alertas importantes sobre manutenções, 
            tickets e patologias mesmo quando o aplicativo está fechado. Para funcionar corretamente, 
            certifique-se de que as notificações estão habilitadas nas configurações do seu dispositivo.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
