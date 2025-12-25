import { ScrollView, Text, View, TouchableOpacity, Platform, FlatList } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type MaintenanceType = "preventive" | "corrective" | "predictive";
type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "overdue" | "cancelled";
type MaintenanceCategory = "hydraulic" | "electrical" | "hvac" | "elevator" | "fire_safety" | "general";

interface MaintenanceTask {
  id: string;
  title: string;
  description: string;
  property: string;
  unit?: string;
  location: string;
  type: MaintenanceType;
  category: MaintenanceCategory;
  status: MaintenanceStatus;
  priority: "low" | "medium" | "high";
  scheduledDate: string;
  completedDate?: string;
  assignedTo: string;
  estimatedDuration: string;
  linkedPathology?: string;
  linkedAsBuilt?: string;
  photosCount: number;
  notesCount: number;
}

// Configurações
const TYPE_CONFIG: Record<MaintenanceType, { label: string; color: string; icon: IconSymbolName }> = {
  preventive: { label: "Preventiva", color: "primary", icon: "calendar" },
  corrective: { label: "Corretiva", color: "warning", icon: "wrench.and.screwdriver.fill" },
  predictive: { label: "Preditiva", color: "accent", icon: "chart.bar.fill" },
};

const STATUS_CONFIG: Record<MaintenanceStatus, { label: string; color: string; bgColor: string }> = {
  scheduled: { label: "Agendada", color: "primary", bgColor: "bg-primary/10" },
  in_progress: { label: "Em Andamento", color: "accent", bgColor: "bg-accent/10" },
  completed: { label: "Concluída", color: "success", bgColor: "bg-success/10" },
  overdue: { label: "Atrasada", color: "error", bgColor: "bg-error/10" },
  cancelled: { label: "Cancelada", color: "muted", bgColor: "bg-muted/10" },
};

const CATEGORY_CONFIG: Record<MaintenanceCategory, { label: string; icon: IconSymbolName }> = {
  hydraulic: { label: "Hidráulica", icon: "drop.fill" },
  electrical: { label: "Elétrica", icon: "bolt.fill" },
  hvac: { label: "Climatização", icon: "thermometer" },
  elevator: { label: "Elevador", icon: "arrow.up.arrow.down" },
  fire_safety: { label: "Incêndio", icon: "flame.fill" },
  general: { label: "Geral", icon: "wrench.and.screwdriver.fill" },
};

// Dados de demonstração
const DEMO_TASKS: MaintenanceTask[] = [
  {
    id: "mnt-001",
    title: "Limpeza de caixa d'água",
    description: "Limpeza e desinfecção semestral da caixa d'água do edifício",
    property: "Edifício Grand Palais",
    location: "Cobertura - Reservatório Superior",
    type: "preventive",
    category: "hydraulic",
    status: "scheduled",
    priority: "high",
    scheduledDate: "28 Dez 2025",
    assignedTo: "HidroTech Serviços",
    estimatedDuration: "4 horas",
    photosCount: 0,
    notesCount: 0,
  },
  {
    id: "mnt-002",
    title: "Manutenção de elevadores",
    description: "Manutenção mensal preventiva dos elevadores sociais e de serviço",
    property: "Edifício Grand Palais",
    location: "Casa de Máquinas",
    type: "preventive",
    category: "elevator",
    status: "in_progress",
    priority: "high",
    scheduledDate: "25 Dez 2025",
    assignedTo: "Atlas Elevadores",
    estimatedDuration: "6 horas",
    photosCount: 3,
    notesCount: 2,
  },
  {
    id: "mnt-003",
    title: "Reparo de infiltração",
    description: "Correção de infiltração identificada no banheiro social",
    property: "Edifício Grand Palais",
    unit: "Apt 1502",
    location: "Banheiro Social - Teto",
    type: "corrective",
    category: "hydraulic",
    status: "completed",
    priority: "medium",
    scheduledDate: "20 Dez 2025",
    completedDate: "22 Dez 2025",
    assignedTo: "João Silva",
    estimatedDuration: "3 horas",
    linkedPathology: "PTH-002",
    linkedAsBuilt: "ASB-003",
    photosCount: 8,
    notesCount: 4,
  },
  {
    id: "mnt-004",
    title: "Inspeção de quadros elétricos",
    description: "Inspeção termográfica dos quadros elétricos das áreas comuns",
    property: "Residencial Mont Blanc",
    location: "Subsolo - Sala Técnica",
    type: "predictive",
    category: "electrical",
    status: "overdue",
    priority: "high",
    scheduledDate: "15 Dez 2025",
    assignedTo: "EletroSafe",
    estimatedDuration: "2 horas",
    photosCount: 0,
    notesCount: 1,
  },
  {
    id: "mnt-005",
    title: "Teste de sistema de incêndio",
    description: "Teste anual do sistema de detecção e combate a incêndio",
    property: "Torre Lumière",
    location: "Todas as áreas",
    type: "preventive",
    category: "fire_safety",
    status: "scheduled",
    priority: "high",
    scheduledDate: "30 Dez 2025",
    assignedTo: "FireTech Sistemas",
    estimatedDuration: "8 horas",
    photosCount: 0,
    notesCount: 0,
  },
];

type FilterType = "all" | MaintenanceStatus;

export default function MaintenanceScreen() {
  const colors = useColors();
  const [filter, setFilter] = useState<FilterType>("all");
  const [tasks] = useState(DEMO_TASKS);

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

  const filteredTasks = filter === "all" 
    ? tasks 
    : tasks.filter(t => t.status === filter);

  const stats = {
    total: tasks.length,
    scheduled: tasks.filter(t => t.status === "scheduled").length,
    inProgress: tasks.filter(t => t.status === "in_progress").length,
    completed: tasks.filter(t => t.status === "completed").length,
    overdue: tasks.filter(t => t.status === "overdue").length,
  };

  const filters: { key: FilterType; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: stats.total },
    { key: "overdue", label: "Atrasadas", count: stats.overdue },
    { key: "in_progress", label: "Em Andamento", count: stats.inProgress },
    { key: "scheduled", label: "Agendadas", count: stats.scheduled },
    { key: "completed", label: "Concluídas", count: stats.completed },
  ];

  const renderTask = ({ item }: { item: MaintenanceTask }) => {
    const typeConfig = TYPE_CONFIG[item.type];
    const statusConfig = STATUS_CONFIG[item.status];
    const categoryConfig = CATEGORY_CONFIG[item.category];

    return (
      <TouchableOpacity
        className="mx-4 mb-3 bg-surface rounded-xl border border-border overflow-hidden"
        activeOpacity={0.7}
        onPress={() => {
          handleHaptic();
          router.push(`/technician/maintenance/${item.id}` as any);
        }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
          <View className="flex-row items-center">
            <View
              className="w-8 h-8 rounded-lg items-center justify-center mr-3"
              style={{ backgroundColor: `${getColorValue(typeConfig.color)}20` }}
            >
              <IconSymbol name={categoryConfig.icon} size={16} color={getColorValue(typeConfig.color)} />
            </View>
            <View>
              <Text className="text-xs text-muted">{typeConfig.label}</Text>
              <Text className="text-sm font-medium text-foreground">{item.title}</Text>
            </View>
          </View>
          <View className={`px-2 py-1 rounded-full ${statusConfig.bgColor}`}>
            <Text className={`text-xs font-medium text-${statusConfig.color}`}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        {/* Content */}
        <View className="px-4 py-3">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="building.2.fill" size={12} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{item.property}</Text>
            {item.unit && <Text className="text-xs text-muted"> • {item.unit}</Text>}
          </View>
          <View className="flex-row items-center mb-2">
            <IconSymbol name="location.fill" size={12} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{item.location}</Text>
          </View>
          
          <View className="flex-row items-center justify-between mt-2 pt-2 border-t border-border">
            <View className="flex-row items-center">
              <IconSymbol name="calendar" size={12} color={item.status === "overdue" ? colors.error : colors.muted} />
              <Text className={`text-xs ml-1 ${item.status === "overdue" ? "text-error font-medium" : "text-muted"}`}>
                {item.scheduledDate}
              </Text>
            </View>
            <View className="flex-row items-center">
              <IconSymbol name="person.fill" size={12} color={colors.muted} />
              <Text className="text-xs text-muted ml-1">{item.assignedTo}</Text>
            </View>
          </View>

          {/* Links */}
          {(item.linkedPathology || item.linkedAsBuilt) && (
            <View className="flex-row items-center mt-2 pt-2 border-t border-border gap-3">
              {item.linkedPathology && (
                <View className="flex-row items-center">
                  <IconSymbol name="exclamationmark.triangle.fill" size={10} color={colors.error} />
                  <Text className="text-xs text-error ml-1">{item.linkedPathology}</Text>
                </View>
              )}
              {item.linkedAsBuilt && (
                <View className="flex-row items-center">
                  <IconSymbol name="doc.badge.plus" size={10} color={colors.success} />
                  <Text className="text-xs text-success ml-1">{item.linkedAsBuilt}</Text>
                </View>
              )}
            </View>
          )}

          {/* Attachments */}
          {(item.photosCount > 0 || item.notesCount > 0) && (
            <View className="flex-row items-center mt-2 gap-3">
              {item.photosCount > 0 && (
                <View className="flex-row items-center">
                  <IconSymbol name="camera.fill" size={10} color={colors.muted} />
                  <Text className="text-xs text-muted ml-1">{item.photosCount}</Text>
                </View>
              )}
              {item.notesCount > 0 && (
                <View className="flex-row items-center">
                  <IconSymbol name="doc.text.fill" size={10} color={colors.muted} />
                  <Text className="text-xs text-muted ml-1">{item.notesCount}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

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
          <Text className="text-lg font-semibold text-foreground">Gestão de Manutenção</Text>
          <Text className="text-xs text-muted">{stats.total} tarefas</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-primary items-center justify-center"
          onPress={() => {
            handleHaptic();
            router.push("/technician/new-maintenance" as any);
          }}
        >
          <IconSymbol name="plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
      >
        <View className="flex-row gap-3">
          <View className="bg-error/10 rounded-xl px-4 py-3 min-w-[100px]">
            <Text className="text-2xl font-bold text-error">{stats.overdue}</Text>
            <Text className="text-xs text-error">Atrasadas</Text>
          </View>
          <View className="bg-accent/10 rounded-xl px-4 py-3 min-w-[100px]">
            <Text className="text-2xl font-bold text-accent">{stats.inProgress}</Text>
            <Text className="text-xs text-accent">Em Andamento</Text>
          </View>
          <View className="bg-primary/10 rounded-xl px-4 py-3 min-w-[100px]">
            <Text className="text-2xl font-bold text-primary">{stats.scheduled}</Text>
            <Text className="text-xs text-primary">Agendadas</Text>
          </View>
          <View className="bg-success/10 rounded-xl px-4 py-3 min-w-[100px]">
            <Text className="text-2xl font-bold text-success">{stats.completed}</Text>
            <Text className="text-xs text-success">Concluídas</Text>
          </View>
        </View>
      </ScrollView>

      {/* Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12 }}
      >
        <View className="flex-row gap-2">
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              className={`px-4 py-2 rounded-full border ${
                filter === f.key
                  ? "bg-primary border-primary"
                  : "bg-surface border-border"
              }`}
              activeOpacity={0.7}
              onPress={() => {
                handleHaptic();
                setFilter(f.key);
              }}
            >
              <Text
                className={`text-sm font-medium ${
                  filter === f.key ? "text-white" : "text-foreground"
                }`}
              >
                {f.label} ({f.count})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <View className="items-center py-12">
            <IconSymbol name="checkmark.circle.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhuma tarefa encontrada</Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}
