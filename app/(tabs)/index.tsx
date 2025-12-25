import { ScrollView, Text, View, TouchableOpacity, RefreshControl } from "react-native";
import { useState, useCallback } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Dados de demonstração
const DEMO_PROPERTY = {
  name: "Edifício Grand Palais",
  unit: "Cobertura 2401",
  tower: "Torre Norte",
  area: "450m²",
};

const DEMO_ALERTS = [
  { id: "1", type: "warning", title: "Manutenção de ar-condicionado", description: "Vence em 5 dias", icon: "thermometer" as const },
  { id: "2", type: "error", title: "Ticket #127 aguardando aprovação", description: "Reparo hidráulico concluído", icon: "drop.fill" as const },
];

const DEMO_MAINTENANCE = [
  { id: "1", title: "Limpeza de caixa d'água", date: "15 Jan 2026", category: "Hidráulica" },
  { id: "2", title: "Revisão do sistema elétrico", date: "28 Jan 2026", category: "Elétrica" },
  { id: "3", title: "Manutenção dos elevadores", date: "10 Fev 2026", category: "Equipamentos" },
];

const DEMO_STATS = {
  activeWarranties: 12,
  resolvedTickets: 8,
  pendingTickets: 2,
};

export default function HomeScreen() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const navigateToManuals = () => {
    handleHaptic();
    router.push("/manuals");
  };

  const navigateToNewTicket = () => {
    handleHaptic();
    router.push("/tickets");
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <View className="px-6 pt-4 pb-6 flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-base text-muted">Bem-vindo de volta</Text>
            <Text className="text-2xl font-bold text-foreground mt-1">{DEMO_PROPERTY.name}</Text>
          </View>
          <TouchableOpacity
            className="w-10 h-10 rounded-full bg-surface items-center justify-center border border-border"
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              router.push("/notifications");
            }}
          >
            <IconSymbol name="bell.fill" size={20} color={colors.primary} />
            <View className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-error items-center justify-center">
              <Text className="text-[10px] font-bold text-white">2</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Property Card */}
        <View className="mx-6 bg-surface rounded-2xl p-5 border border-border mb-6">
          <View className="flex-row items-center mb-4">
            <View className="w-12 h-12 rounded-xl bg-primary/10 items-center justify-center mr-4">
              <IconSymbol name="building.2.fill" size={24} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-foreground">{DEMO_PROPERTY.unit}</Text>
              <Text className="text-sm text-muted">{DEMO_PROPERTY.tower}</Text>
            </View>
            <View className="bg-gold/10 px-3 py-1 rounded-full">
              <Text className="text-xs font-medium text-gold">{DEMO_PROPERTY.area}</Text>
            </View>
          </View>
          
          {/* Stats Row */}
          <View className="flex-row justify-between pt-4 border-t border-border">
            <View className="items-center flex-1">
              <Text className="text-2xl font-bold text-success">{DEMO_STATS.activeWarranties}</Text>
              <Text className="text-xs text-muted mt-1">Garantias Ativas</Text>
            </View>
            <View className="items-center flex-1 border-l border-r border-border">
              <Text className="text-2xl font-bold text-primary">{DEMO_STATS.resolvedTickets}</Text>
              <Text className="text-xs text-muted mt-1">Tickets Resolvidos</Text>
            </View>
            <View className="items-center flex-1">
              <Text className="text-2xl font-bold text-warning">{DEMO_STATS.pendingTickets}</Text>
              <Text className="text-xs text-muted mt-1">Pendentes</Text>
            </View>
          </View>
        </View>

        {/* Alerts Section */}
        {DEMO_ALERTS.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-foreground px-6 mb-3">Alertas</Text>
            {DEMO_ALERTS.map((alert) => (
              <TouchableOpacity
                key={alert.id}
                className="mx-6 mb-3 bg-surface rounded-xl p-4 border border-border flex-row items-center"
                activeOpacity={0.7}
                onPress={handleHaptic}
              >
                <View
                  className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                    alert.type === "error" ? "bg-error/10" : "bg-warning/10"
                  }`}
                >
                  <IconSymbol
                    name={alert.icon}
                    size={20}
                    color={alert.type === "error" ? colors.error : colors.warning}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-foreground">{alert.title}</Text>
                  <Text className="text-xs text-muted mt-0.5">{alert.description}</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={colors.muted} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground px-6 mb-3">Ações Rápidas</Text>
          <View className="flex-row px-6 gap-3">
            <TouchableOpacity
              className="flex-1 bg-primary rounded-xl p-4 items-center"
              activeOpacity={0.8}
              onPress={navigateToNewTicket}
            >
              <View className="w-12 h-12 rounded-full bg-white/20 items-center justify-center mb-2">
                <IconSymbol name="plus" size={24} color="#FFFFFF" />
              </View>
              <Text className="text-sm font-medium text-white">Abrir Ticket</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              className="flex-1 bg-surface rounded-xl p-4 items-center border border-border"
              activeOpacity={0.8}
              onPress={navigateToManuals}
            >
              <View className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center mb-2">
                <IconSymbol name="book.fill" size={24} color={colors.primary} />
              </View>
              <Text className="text-sm font-medium text-foreground">Ver Manual</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              className="flex-1 bg-surface rounded-xl p-4 items-center border border-border"
              activeOpacity={0.8}
              onPress={handleHaptic}
            >
              <View className="w-12 h-12 rounded-full bg-accent/10 items-center justify-center mb-2">
                <IconSymbol name="phone.fill" size={24} color={colors.accent} />
              </View>
              <Text className="text-sm font-medium text-foreground">Síndico</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Upcoming Maintenance */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center px-6 mb-3">
            <Text className="text-lg font-semibold text-foreground">Próximas Manutenções</Text>
            <TouchableOpacity onPress={handleHaptic}>
              <Text className="text-sm font-medium text-primary">Ver todas</Text>
            </TouchableOpacity>
          </View>
          
          {DEMO_MAINTENANCE.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              className={`mx-6 bg-surface p-4 border border-border flex-row items-center ${
                index === 0 ? "rounded-t-xl" : ""
              } ${index === DEMO_MAINTENANCE.length - 1 ? "rounded-b-xl" : "border-b-0"}`}
              activeOpacity={0.7}
              onPress={handleHaptic}
            >
              <View className="w-10 h-10 rounded-lg bg-primary/10 items-center justify-center mr-3">
                <IconSymbol name="calendar" size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">{item.title}</Text>
                <Text className="text-xs text-muted mt-0.5">{item.category}</Text>
              </View>
              <View className="bg-surface px-3 py-1 rounded-full border border-border">
                <Text className="text-xs font-medium text-muted">{item.date}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
