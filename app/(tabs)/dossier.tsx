import { ScrollView, Text, View, TouchableOpacity, Platform } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos de eventos do dossiê
type EventType = "maintenance" | "ticket" | "warranty" | "document" | "inspection";

const EVENT_CONFIG: Record<EventType, { label: string; icon: IconSymbolName; color: string }> = {
  maintenance: { label: "Manutenção", icon: "hammer.fill", color: "primary" },
  ticket: { label: "Assistência Técnica", icon: "wrench.and.screwdriver.fill", color: "warning" },
  warranty: { label: "Garantia", icon: "shield.fill", color: "success" },
  document: { label: "Documento", icon: "doc.fill", color: "accent" },
  inspection: { label: "Vistoria", icon: "magnifyingglass", color: "muted" },
};

const FILTER_OPTIONS = [
  { id: "all", label: "Todos" },
  { id: "maintenance", label: "Manutenção" },
  { id: "ticket", label: "AT" },
  { id: "warranty", label: "Garantia" },
  { id: "document", label: "Documentos" },
];

// Dados de demonstração do dossiê
const DEMO_EVENTS = [
  {
    id: "1",
    type: "ticket" as EventType,
    title: "Ticket #127 - Vazamento resolvido",
    description: "Reparo da torneira da cozinha concluído e aprovado pelo proprietário",
    date: "23 Dez 2025",
    time: "14:32",
    hash: "a7f3b2c1d4e5",
    verified: true,
    details: {
      technician: "João Silva",
      photos: 3,
      signature: true,
    },
  },
  {
    id: "2",
    type: "maintenance" as EventType,
    title: "Manutenção preventiva - Ar-condicionado",
    description: "Limpeza e verificação do sistema de climatização realizada",
    date: "20 Dez 2025",
    time: "10:15",
    hash: "b8c4d3e2f1a6",
    verified: true,
    details: {
      technician: "Carlos Mendes",
      photos: 2,
      signature: true,
    },
  },
  {
    id: "3",
    type: "warranty" as EventType,
    title: "Garantia ativada - Piso laminado",
    description: "Solicitação de garantia para reparo de piso no quarto",
    date: "15 Dez 2025",
    time: "09:00",
    hash: "c9d5e4f3a2b7",
    verified: true,
    details: {
      warranty_end: "15 Dez 2028",
      status: "Aprovada",
    },
  },
  {
    id: "4",
    type: "document" as EventType,
    title: "Manual do proprietário atualizado",
    description: "Nova versão do manual com atualizações de manutenção preventiva",
    date: "10 Dez 2025",
    time: "16:45",
    hash: "d0e6f5a4b3c8",
    verified: true,
    details: {
      version: "2.1.0",
      pages: 45,
    },
  },
  {
    id: "5",
    type: "inspection" as EventType,
    title: "Vistoria de entrega",
    description: "Vistoria inicial do imóvel realizada com sucesso",
    date: "01 Nov 2025",
    time: "11:00",
    hash: "e1f7a6b5c4d9",
    verified: true,
    details: {
      inspector: "Maria Santos",
      items_checked: 127,
      issues_found: 0,
    },
  },
];

export default function DossierScreen() {
  const colors = useColors();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const filteredEvents = selectedFilter === "all"
    ? DEMO_EVENTS
    : DEMO_EVENTS.filter(e => e.type === selectedFilter);

  const getColorValue = (colorName: string) => {
    const colorMap: Record<string, string> = {
      primary: colors.primary,
      warning: colors.warning,
      success: colors.success,
      accent: colors.accent,
      muted: colors.muted,
    };
    return colorMap[colorName] || colors.primary;
  };

  const renderEventCard = (event: typeof DEMO_EVENTS[0], index: number) => {
    const config = EVENT_CONFIG[event.type];
    const isExpanded = expandedEvent === event.id;
    const isLast = index === filteredEvents.length - 1;

    return (
      <View key={event.id} className="flex-row">
        {/* Timeline Line */}
        <View className="items-center mr-4">
          <View
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: `${getColorValue(config.color)}20` }}
          >
            <IconSymbol name={config.icon} size={18} color={getColorValue(config.color)} />
          </View>
          {!isLast && (
            <View className="w-0.5 flex-1 bg-border my-2" style={{ minHeight: 40 }} />
          )}
        </View>

        {/* Event Content */}
        <TouchableOpacity
          className={`flex-1 bg-surface rounded-xl p-4 border border-border mb-4 ${isLast ? "" : ""}`}
          activeOpacity={0.7}
          onPress={() => {
            handleHaptic();
            router.push(`/dossier/${event.id}`);
          }}
        >
          {/* Header */}
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1 mr-2">
              <View className="flex-row items-center mb-1">
                <Text className="text-xs font-medium text-muted">{config.label}</Text>
                {event.verified && (
                  <View className="flex-row items-center ml-2">
                    <IconSymbol name="checkmark.circle.fill" size={12} color={colors.success} />
                    <Text className="text-xs text-success ml-1">Verificado</Text>
                  </View>
                )}
              </View>
              <Text className="text-sm font-semibold text-foreground">{event.title}</Text>
            </View>
            <View className="items-end">
              <Text className="text-xs text-muted">{event.date}</Text>
              <Text className="text-xs text-muted">{event.time}</Text>
            </View>
          </View>

          <Text className="text-sm text-muted mb-3">{event.description}</Text>

          {/* Hash */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center bg-background px-2 py-1 rounded">
              <IconSymbol name="lock.fill" size={12} color={colors.muted} />
              <Text className="text-xs text-muted ml-1 font-mono">#{event.hash}</Text>
            </View>
            <IconSymbol
              name={isExpanded ? "chevron.up" : "chevron.down"}
              size={16}
              color={colors.muted}
            />
          </View>

          {/* Expanded Details */}
          {isExpanded && (
            <View className="mt-4 pt-4 border-t border-border">
              <Text className="text-xs font-medium text-foreground mb-2">Detalhes</Text>
              {event.details && Object.entries(event.details).map(([key, value]) => (
                <View key={key} className="flex-row justify-between mb-1">
                  <Text className="text-xs text-muted capitalize">
                    {key.replace(/_/g, " ")}
                  </Text>
                  <Text className="text-xs text-foreground">
                    {typeof value === "boolean" ? (value ? "Sim" : "Não") : String(value)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <Text className="text-2xl font-bold text-foreground">Dossiê Jurídico</Text>
        <Text className="text-sm text-muted mt-1">Registro imutável de todas as atividades</Text>
      </View>

      {/* Integrity Badge */}
      <View className="mx-6 mb-4 bg-success/10 rounded-xl p-4 flex-row items-center">
        <View className="w-10 h-10 rounded-full bg-success/20 items-center justify-center mr-3">
          <IconSymbol name="shield.fill" size={20} color={colors.success} />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-success">Integridade Verificada</Text>
          <Text className="text-xs text-muted mt-0.5">
            Todos os {DEMO_EVENTS.length} registros estão íntegros
          </Text>
        </View>
        <TouchableOpacity
          className="bg-success/20 px-3 py-1.5 rounded-full"
          activeOpacity={0.7}
          onPress={handleHaptic}
        >
          <Text className="text-xs font-medium text-success">Verificar</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        className="mb-4"
      >
        {FILTER_OPTIONS.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            className={`px-4 py-2 rounded-full border ${
              selectedFilter === filter.id
                ? "bg-primary border-primary"
                : "bg-surface border-border"
            }`}
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              setSelectedFilter(filter.id);
            }}
          >
            <Text
              className={`text-sm font-medium ${
                selectedFilter === filter.id ? "text-white" : "text-muted"
              }`}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Timeline */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
      >
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event, index) => renderEventCard(event, index))
        ) : (
          <View className="items-center py-12">
            <IconSymbol name="doc.text.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhum registro encontrado</Text>
          </View>
        )}
      </ScrollView>

      {/* Export FAB */}
      <TouchableOpacity
        className="absolute bottom-24 right-6 flex-row items-center bg-primary px-5 py-3 rounded-full shadow-lg"
        activeOpacity={0.8}
        onPress={handleHaptic}
        style={{
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <IconSymbol name="square.and.arrow.up" size={18} color="#FFFFFF" />
        <Text className="text-sm font-medium text-white ml-2">Exportar PDF</Text>
      </TouchableOpacity>
    </ScreenContainer>
  );
}
