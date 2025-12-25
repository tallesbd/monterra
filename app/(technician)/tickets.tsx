import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, FlatList } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type TicketStatus = "pending" | "in_progress" | "inspection" | "completed";
type TicketPriority = "low" | "medium" | "high";

interface Ticket {
  id: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  priority: TicketPriority;
  status: TicketStatus;
  category: string;
  createdAt: string;
  owner: string;
  hasPhotos: boolean;
  photosCount: number;
}

// Configurações
const STATUS_TABS = [
  { id: "all", label: "Todos" },
  { id: "pending", label: "Pendentes" },
  { id: "in_progress", label: "Em Andamento" },
  { id: "inspection", label: "Vistoria" },
  { id: "completed", label: "Concluídos" },
];

const STATUS_CONFIG: Record<TicketStatus, { label: string; color: string; bgColor: string }> = {
  pending: { label: "Pendente", color: "warning", bgColor: "bg-warning/10" },
  in_progress: { label: "Em Andamento", color: "accent", bgColor: "bg-accent/10" },
  inspection: { label: "Vistoria", color: "primary", bgColor: "bg-primary/10" },
  completed: { label: "Concluído", color: "success", bgColor: "bg-success/10" },
};

const PRIORITY_CONFIG: Record<TicketPriority, { label: string; color: string }> = {
  low: { label: "Baixa", color: "success" },
  medium: { label: "Média", color: "warning" },
  high: { label: "Alta", color: "error" },
};

// Dados de demonstração
const DEMO_TICKETS: Ticket[] = [
  {
    id: "128",
    title: "Infiltração no teto do banheiro",
    description: "Manchas de umidade aparecendo no teto do banheiro social",
    property: "Edifício Grand Palais",
    unit: "Apt 1502",
    priority: "high",
    status: "pending",
    category: "Hidráulica",
    createdAt: "25 Dez 2025",
    owner: "Maria Santos",
    hasPhotos: true,
    photosCount: 3,
  },
  {
    id: "129",
    title: "Ar-condicionado não gela",
    description: "Equipamento liga mas não refrigera adequadamente",
    property: "Residencial Mont Blanc",
    unit: "Apt 801",
    priority: "medium",
    status: "in_progress",
    category: "Climatização",
    createdAt: "24 Dez 2025",
    owner: "Carlos Oliveira",
    hasPhotos: true,
    photosCount: 2,
  },
  {
    id: "130",
    title: "Tomada sem energia",
    description: "Tomada da cozinha parou de funcionar",
    property: "Torre Lumière",
    unit: "Apt 2201",
    priority: "low",
    status: "inspection",
    category: "Elétrica",
    createdAt: "23 Dez 2025",
    owner: "Ana Paula",
    hasPhotos: false,
    photosCount: 0,
  },
  {
    id: "127",
    title: "Vazamento na torneira da cozinha",
    description: "Torneira pingando constantemente",
    property: "Edifício Grand Palais",
    unit: "Cobertura 2401",
    priority: "medium",
    status: "completed",
    category: "Hidráulica",
    createdAt: "20 Dez 2025",
    owner: "Roberto Mendes",
    hasPhotos: true,
    photosCount: 5,
  },
];

export default function TechnicianTicketsScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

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

  const filteredTickets = DEMO_TICKETS.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.unit.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === "all" || ticket.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const renderTicketCard = ({ item: ticket }: { item: Ticket }) => {
    const statusConfig = STATUS_CONFIG[ticket.status];
    const priorityConfig = PRIORITY_CONFIG[ticket.priority];

    return (
      <TouchableOpacity
        className="bg-surface rounded-xl p-4 border border-border mb-3 mx-4"
        activeOpacity={0.7}
        onPress={() => {
          handleHaptic();
          router.push(`/technician/ticket/${ticket.id}` as any);
        }}
      >
        {/* Header */}
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-muted">#{ticket.id}</Text>
              <View className="mx-2 w-1 h-1 rounded-full bg-muted" />
              <Text className="text-xs text-muted">{ticket.category}</Text>
            </View>
            <Text className="text-base font-semibold text-foreground" numberOfLines={2}>
              {ticket.title}
            </Text>
          </View>
          <View
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: getColorValue(priorityConfig.color) }}
          />
        </View>

        {/* Property Info */}
        <View className="flex-row items-center mb-3">
          <IconSymbol name="building.2.fill" size={14} color={colors.muted} />
          <Text className="text-sm text-muted ml-2">{ticket.property}</Text>
          <Text className="text-sm text-muted mx-1">•</Text>
          <Text className="text-sm text-muted">{ticket.unit}</Text>
        </View>

        {/* Footer */}
        <View className="flex-row items-center justify-between pt-3 border-t border-border">
          <View className={`px-2 py-1 rounded-full ${statusConfig.bgColor}`}>
            <Text className={`text-xs font-medium text-${statusConfig.color}`}>
              {statusConfig.label}
            </Text>
          </View>
          <View className="flex-row items-center gap-3">
            {ticket.hasPhotos && (
              <View className="flex-row items-center">
                <IconSymbol name="photo.fill" size={14} color={colors.muted} />
                <Text className="text-xs text-muted ml-1">{ticket.photosCount}</Text>
              </View>
            )}
            <Text className="text-xs text-muted">{ticket.createdAt}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <Text className="text-2xl font-bold text-foreground">Tickets</Text>
        <Text className="text-sm text-muted mt-1">Gerencie seus atendimentos</Text>
      </View>

      {/* Search */}
      <View className="px-6 mb-4">
        <View className="bg-surface rounded-xl border border-border flex-row items-center px-4 py-3">
          <IconSymbol name="magnifyingglass" size={18} color={colors.muted} />
          <TextInput
            className="flex-1 ml-3 text-base text-foreground"
            placeholder="Buscar tickets..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <IconSymbol name="xmark" size={16} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Status Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        className="mb-4"
      >
        {STATUS_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            className={`px-4 py-2 rounded-full border ${
              selectedStatus === tab.id
                ? "bg-warning border-warning"
                : "bg-surface border-border"
            }`}
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              setSelectedStatus(tab.id);
            }}
          >
            <Text
              className={`text-sm font-medium ${
                selectedStatus === tab.id ? "text-white" : "text-foreground"
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tickets List */}
      <FlatList
        data={filteredTickets}
        renderItem={renderTicketCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View className="items-center py-16">
            <IconSymbol name="wrench.and.screwdriver.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhum ticket encontrado</Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}
