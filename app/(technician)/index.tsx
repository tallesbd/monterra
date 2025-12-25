import { ScrollView, Text, View, TouchableOpacity, RefreshControl, Platform } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
interface TicketSummary {
  id: string;
  title: string;
  property: string;
  unit: string;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "inspection";
  createdAt: string;
  category: string;
}

interface DashboardMetrics {
  pendingTickets: number;
  inProgressTickets: number;
  completedToday: number;
  pendingAsBuilt: number;
  pathologiesReported: number;
}

// Dados de demonstração
const DEMO_METRICS: DashboardMetrics = {
  pendingTickets: 5,
  inProgressTickets: 3,
  completedToday: 2,
  pendingAsBuilt: 4,
  pathologiesReported: 7,
};

const DEMO_TICKETS: TicketSummary[] = [
  {
    id: "128",
    title: "Infiltração no teto do banheiro",
    property: "Edifício Grand Palais",
    unit: "Apt 1502",
    priority: "high",
    status: "pending",
    createdAt: "Há 2 horas",
    category: "Hidráulica",
  },
  {
    id: "129",
    title: "Ar-condicionado não gela",
    property: "Residencial Mont Blanc",
    unit: "Apt 801",
    priority: "medium",
    status: "in_progress",
    createdAt: "Há 5 horas",
    category: "Climatização",
  },
  {
    id: "130",
    title: "Tomada sem energia",
    property: "Torre Lumière",
    unit: "Apt 2201",
    priority: "low",
    status: "pending",
    createdAt: "Ontem",
    category: "Elétrica",
  },
];

const PRIORITY_CONFIG = {
  low: { label: "Baixa", color: "success", bgColor: "bg-success/10" },
  medium: { label: "Média", color: "warning", bgColor: "bg-warning/10" },
  high: { label: "Alta", color: "error", bgColor: "bg-error/10" },
};

const STATUS_CONFIG = {
  pending: { label: "Pendente", color: "warning" },
  in_progress: { label: "Em Andamento", color: "accent" },
  inspection: { label: "Vistoria", color: "primary" },
};

export default function TechnicianDashboardScreen() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [metrics] = useState(DEMO_METRICS);
  const [tickets] = useState(DEMO_TICKETS);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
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

  const renderMetricCard = (
    icon: IconSymbolName,
    value: number,
    label: string,
    color: string,
    onPress?: () => void
  ) => (
    <TouchableOpacity
      className="flex-1 bg-surface rounded-xl p-4 border border-border"
      activeOpacity={0.7}
      onPress={() => {
        handleHaptic();
        onPress?.();
      }}
    >
      <View className="flex-row items-center justify-between mb-2">
        <View
          className="w-10 h-10 rounded-lg items-center justify-center"
          style={{ backgroundColor: `${getColorValue(color)}20` }}
        >
          <IconSymbol name={icon} size={20} color={getColorValue(color)} />
        </View>
        <Text className="text-2xl font-bold" style={{ color: getColorValue(color) }}>
          {value}
        </Text>
      </View>
      <Text className="text-xs text-muted">{label}</Text>
    </TouchableOpacity>
  );

  const renderTicketCard = (ticket: TicketSummary) => {
    const priorityConfig = PRIORITY_CONFIG[ticket.priority];
    const statusConfig = STATUS_CONFIG[ticket.status];

    return (
      <TouchableOpacity
        key={ticket.id}
        className="bg-surface rounded-xl p-4 border border-border mb-3"
        activeOpacity={0.7}
        onPress={() => {
          handleHaptic();
          router.push(`/technician/ticket/${ticket.id}`);
        }}
      >
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1 mr-3">
            <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
              {ticket.title}
            </Text>
            <Text className="text-xs text-muted mt-1">
              {ticket.property} • {ticket.unit}
            </Text>
          </View>
          <View className={`px-2 py-1 rounded-full ${priorityConfig.bgColor}`}>
            <Text className={`text-xs font-medium text-${priorityConfig.color}`}>
              {priorityConfig.label}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-border">
          <View className="flex-row items-center">
            <IconSymbol name="tag.fill" size={12} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{ticket.category}</Text>
          </View>
          <View className="flex-row items-center">
            <View
              className="w-2 h-2 rounded-full mr-1"
              style={{ backgroundColor: getColorValue(statusConfig.color) }}
            />
            <Text className="text-xs text-muted">{statusConfig.label}</Text>
          </View>
          <Text className="text-xs text-muted">{ticket.createdAt}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.warning} />
        }
      >
        {/* Header */}
        <View className="px-6 pt-4 pb-6 flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-base text-muted">Olá, João</Text>
            <Text className="text-2xl font-bold text-foreground mt-1">Dashboard AT</Text>
          </View>
          <TouchableOpacity
            className="w-10 h-10 rounded-full bg-surface items-center justify-center border border-border"
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              router.push("/notifications");
            }}
          >
            <IconSymbol name="bell.fill" size={20} color={colors.warning} />
            <View className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-error items-center justify-center">
              <Text className="text-[10px] font-bold text-white">3</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Metrics Grid */}
        <View className="px-6 mb-6">
          <View className="flex-row gap-3 mb-3">
            {renderMetricCard("clock.fill", metrics.pendingTickets, "Pendentes", "warning")}
            {renderMetricCard("hourglass", metrics.inProgressTickets, "Em Andamento", "accent")}
          </View>
          <View className="flex-row gap-3">
            {renderMetricCard("checkmark.circle.fill", metrics.completedToday, "Concluídos Hoje", "success")}
            {renderMetricCard("doc.badge.clock.fill", metrics.pendingAsBuilt, "As-Built Pendentes", "primary")}
          </View>
        </View>

        {/* Quick Actions */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Ações Rápidas</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-warning rounded-xl p-4 items-center"
              activeOpacity={0.8}
              onPress={() => {
                handleHaptic();
                router.push("/technician/new-inspection");
              }}
            >
              <IconSymbol name="camera.fill" size={24} color="#FFFFFF" />
              <Text className="text-sm font-medium text-white mt-2">Nova Vistoria</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-surface rounded-xl p-4 items-center border border-border"
              activeOpacity={0.8}
              onPress={() => {
                handleHaptic();
                router.push("/technician/new-asbuilt");
              }}
            >
              <IconSymbol name="doc.badge.plus" size={24} color={colors.primary} />
              <Text className="text-sm font-medium text-foreground mt-2">Novo As-Built</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-surface rounded-xl p-4 items-center border border-border"
              activeOpacity={0.8}
              onPress={() => {
                handleHaptic();
                router.push("/technician/new-pathology");
              }}
            >
              <IconSymbol name="exclamationmark.triangle.fill" size={24} color={colors.error} />
              <Text className="text-sm font-medium text-foreground mt-2">Patologia</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Tickets */}
        <View className="px-6 pb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-foreground">Tickets Recentes</Text>
            <TouchableOpacity onPress={handleHaptic}>
              <Text className="text-sm font-medium text-warning">Ver todos</Text>
            </TouchableOpacity>
          </View>
          {tickets.map(renderTicketCard)}
        </View>

        {/* Calendar Link */}
        <TouchableOpacity
          className="mx-6 mb-4 bg-accent/10 rounded-xl p-4 border border-accent/20 flex-row items-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            router.push("/technician/calendar" as any);
          }}
        >
          <View className="w-12 h-12 rounded-xl bg-accent/20 items-center justify-center mr-4">
            <IconSymbol name="calendar" size={24} color={colors.accent} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">Calendário de Manutenções</Text>
            <Text className="text-xs text-muted">Visualização mensal e lembretes</Text>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.muted} />
        </TouchableOpacity>

        {/* Maintenance Link */}
        <TouchableOpacity
          className="mx-6 mb-4 bg-primary/10 rounded-xl p-4 border border-primary/20 flex-row items-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            router.push("/technician/maintenance" as any);
          }}
        >
          <View className="w-12 h-12 rounded-xl bg-primary/20 items-center justify-center mr-4">
            <IconSymbol name="wrench.and.screwdriver.fill" size={24} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">Gestão de Manutenção</Text>
            <Text className="text-xs text-muted">Lista, filtros e detalhes</Text>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.muted} />
        </TouchableOpacity>

        {/* Analytics Link */}
        <TouchableOpacity
          className="mx-6 mb-4 bg-purple-500/10 rounded-xl p-4 border border-purple-500/20 flex-row items-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            router.push("/technician/analytics" as any);
          }}
        >
          <View className="w-12 h-12 rounded-xl bg-purple-500/20 items-center justify-center mr-4">
            <IconSymbol name="chart.bar.fill" size={24} color="#8B5CF6" />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">Dashboard Analytics</Text>
            <Text className="text-xs text-muted">Métricas, gráficos e indicadores</Text>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.muted} />
        </TouchableOpacity>

        {/* Checklists Link */}
        <TouchableOpacity
          className="mx-6 mb-4 bg-cyan-500/10 rounded-xl p-4 border border-cyan-500/20 flex-row items-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            router.push("/technician/checklists" as any);
          }}
        >
          <View className="w-12 h-12 rounded-xl bg-cyan-500/20 items-center justify-center mr-4">
            <IconSymbol name="checklist" size={24} color="#06B6D4" />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">Checklists de Inspeção</Text>
            <Text className="text-xs text-muted">Templates e execuções de vistorias</Text>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.muted} />
        </TouchableOpacity>

        {/* Reports Link */}
        <TouchableOpacity
          className="mx-6 mb-4 bg-success/10 rounded-xl p-4 border border-success/20 flex-row items-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            router.push("/technician/reports" as any);
          }}
        >
          <View className="w-12 h-12 rounded-xl bg-success/20 items-center justify-center mr-4">
            <IconSymbol name="doc.text.fill" size={24} color={colors.success} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">Relatórios Gerenciais</Text>
            <Text className="text-xs text-muted">Gerar PDF de patologias, As-Built e manutenções</Text>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.muted} />
        </TouchableOpacity>

        {/* Pathologies Alert */}
        <View className="mx-6 mb-6 bg-error/10 rounded-xl p-4 border border-error/20">
          <View className="flex-row items-center">
            <IconSymbol name="exclamationmark.triangle.fill" size={20} color={colors.error} />
            <Text className="text-sm font-medium text-error ml-2">
              {metrics.pathologiesReported} patologias aguardando documentação
            </Text>
          </View>
          <TouchableOpacity
            className="mt-3 bg-error py-2 rounded-lg items-center"
            activeOpacity={0.8}
            onPress={() => {
              handleHaptic();
              router.push("/(technician)/pathologies");
            }}
          >
            <Text className="text-sm font-medium text-white">Ver Patologias</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
