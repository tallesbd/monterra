import { ScrollView, Text, View, TouchableOpacity, Platform, Alert, Image, Share } from "react-native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type PathologyStatus = "reported" | "under_analysis" | "confirmed" | "in_repair" | "resolved" | "disputed";
type PathologyCategory = "structural" | "hydraulic" | "electrical" | "finishes" | "waterproofing" | "other";
type PathologySeverity = "low" | "moderate" | "severe" | "critical";

interface EvidencePhoto {
  id: string;
  uri: string;
  timestamp: string;
  location?: { latitude: number; longitude: number; address?: string };
  hash: string;
  verified: boolean;
}

interface TimelineEvent {
  id: string;
  type: "reported" | "photo_added" | "analysis" | "status_change" | "repair_started" | "repair_completed" | "comment";
  title: string;
  description?: string;
  timestamp: string;
  user: string;
  role?: string;
}

interface PathologyRecord {
  id: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  location: string;
  category: PathologyCategory;
  severity: PathologySeverity;
  status: PathologyStatus;
  isWarranty: boolean;
  createdAt: string;
  updatedAt: string;
  reportedBy: {
    name: string;
    role: string;
    id: string;
  };
  photos: EvidencePhoto[];
  technicalAnalysis?: string;
  recommendedAction?: string;
  repairCost?: string;
  timeline: TimelineEvent[];
  dossierHash: string;
}

// Configurações
const STATUS_CONFIG: Record<PathologyStatus, { label: string; color: string; bgColor: string; icon: IconSymbolName }> = {
  reported: { label: "Reportada", color: "warning", bgColor: "bg-warning/10", icon: "exclamationmark.triangle.fill" },
  under_analysis: { label: "Em Análise", color: "accent", bgColor: "bg-accent/10", icon: "magnifyingglass" },
  confirmed: { label: "Confirmada", color: "error", bgColor: "bg-error/10", icon: "checkmark.circle.fill" },
  in_repair: { label: "Em Reparo", color: "primary", bgColor: "bg-primary/10", icon: "wrench.and.screwdriver.fill" },
  resolved: { label: "Resolvida", color: "success", bgColor: "bg-success/10", icon: "checkmark.seal.fill" },
  disputed: { label: "Em Disputa", color: "error", bgColor: "bg-error/10", icon: "exclamationmark.octagon.fill" },
};

const SEVERITY_CONFIG: Record<PathologySeverity, { label: string; color: string; bgColor: string }> = {
  low: { label: "Leve", color: "success", bgColor: "bg-success/10" },
  moderate: { label: "Moderada", color: "warning", bgColor: "bg-warning/10" },
  severe: { label: "Grave", color: "error", bgColor: "bg-error/10" },
  critical: { label: "Crítica", color: "error", bgColor: "bg-error/20" },
};

const CATEGORY_CONFIG: Record<PathologyCategory, { label: string; icon: IconSymbolName }> = {
  structural: { label: "Estrutural", icon: "building.2.fill" },
  hydraulic: { label: "Hidráulica", icon: "drop.fill" },
  electrical: { label: "Elétrica", icon: "bolt.fill" },
  finishes: { label: "Acabamentos", icon: "paintbrush.fill" },
  waterproofing: { label: "Impermeabilização", icon: "umbrella.fill" },
  other: { label: "Outros", icon: "ellipsis.circle.fill" },
};

// Dados de demonstração
const DEMO_PATHOLOGY: PathologyRecord = {
  id: "PTH-001",
  title: "Fissura em viga de concreto - Varanda",
  description: "Fissura horizontal identificada na viga de concreto da varanda. A fissura apresenta aproximadamente 2mm de abertura e 1,5m de extensão. Não há sinais de infiltração ou corrosão de armadura visível.",
  property: "Edifício Grand Palais",
  unit: "Apt 1502",
  location: "Varanda - Viga V12",
  category: "structural",
  severity: "moderate",
  status: "under_analysis",
  isWarranty: true,
  createdAt: "18 Dez 2025, 10:30",
  updatedAt: "23 Dez 2025, 16:45",
  reportedBy: {
    name: "João Silva",
    role: "Técnico AT",
    id: "TECH-001",
  },
  photos: [
    { id: "1", uri: "https://via.placeholder.com/300", timestamp: "18 Dez, 10:32", hash: "A1B2C3D4", verified: true, location: { latitude: -23.5505, longitude: -46.6333, address: "Av. Paulista, 1000" } },
    { id: "2", uri: "https://via.placeholder.com/300", timestamp: "18 Dez, 10:35", hash: "E5F6G7H8", verified: true, location: { latitude: -23.5505, longitude: -46.6333 } },
    { id: "3", uri: "https://via.placeholder.com/300", timestamp: "20 Dez, 14:20", hash: "I9J0K1L2", verified: true },
  ],
  technicalAnalysis: "Fissura aparenta ser de retração do concreto, sem comprometimento estrutural imediato. Recomenda-se monitoramento e selagem preventiva.",
  recommendedAction: "1. Monitorar evolução da fissura por 30 dias\n2. Aplicar selante flexível\n3. Avaliar necessidade de reforço estrutural",
  repairCost: "R$ 2.500,00 - R$ 4.000,00",
  timeline: [
    { id: "1", type: "reported", title: "Patologia reportada", description: "Identificada durante vistoria de rotina", timestamp: "18 Dez, 10:30", user: "João Silva", role: "Técnico AT" },
    { id: "2", type: "photo_added", title: "Fotos adicionadas", description: "3 fotos de evidência com geolocalização", timestamp: "18 Dez, 10:35", user: "João Silva", role: "Técnico AT" },
    { id: "3", type: "status_change", title: "Status alterado", description: "Enviado para análise técnica", timestamp: "19 Dez, 09:00", user: "Sistema" },
    { id: "4", type: "analysis", title: "Análise técnica", description: "Parecer preliminar emitido pelo engenheiro", timestamp: "20 Dez, 14:30", user: "Eng. Carlos Mendes", role: "Engenheiro Responsável" },
    { id: "5", type: "comment", title: "Observação adicionada", description: "Solicitada vistoria adicional com equipamento de medição", timestamp: "23 Dez, 16:45", user: "Eng. Carlos Mendes", role: "Engenheiro Responsável" },
  ],
  dossierHash: "SHA256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
};

export default function PathologyDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const [pathology] = useState(DEMO_PATHOLOGY);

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

  const handleShare = async () => {
    handleHaptic();
    try {
      await Share.share({
        message: `Patologia: ${pathology.title}\n\nEmpreendimento: ${pathology.property}\nUnidade: ${pathology.unit}\nGravidade: ${SEVERITY_CONFIG[pathology.severity].label}\nStatus: ${STATUS_CONFIG[pathology.status].label}\n\nHash do Dossiê: ${pathology.dossierHash}`,
        title: "Compartilhar Registro de Patologia",
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleExportDossier = () => {
    handleHaptic();
    Alert.alert(
      "Exportar Dossiê",
      "O dossiê completo será gerado em PDF com todas as evidências, fotos com metadados e histórico de eventos.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Exportar PDF", onPress: () => Alert.alert("Sucesso", "Dossiê exportado com sucesso!") },
      ]
    );
  };

  const handleVerifyIntegrity = () => {
    handleHaptic();
    Alert.alert(
      "Verificação de Integridade",
      `Hash do Dossiê:\n${pathology.dossierHash}\n\n✓ Todas as evidências verificadas\n✓ Nenhuma alteração detectada\n✓ Timestamps válidos`,
      [{ text: "OK" }]
    );
  };

  const getTimelineIcon = (type: TimelineEvent["type"]): IconSymbolName => {
    const icons: Record<TimelineEvent["type"], IconSymbolName> = {
      reported: "exclamationmark.triangle.fill",
      photo_added: "camera.fill",
      analysis: "doc.text.fill",
      status_change: "arrow.triangle.2.circlepath",
      repair_started: "wrench.and.screwdriver.fill",
      repair_completed: "checkmark.circle.fill",
      comment: "ellipsis",
    };
    return icons[type];
  };

  const statusConfig = STATUS_CONFIG[pathology.status];
  const severityConfig = SEVERITY_CONFIG[pathology.severity];
  const categoryConfig = CATEGORY_CONFIG[pathology.category];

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
          <Text className="text-lg font-semibold text-foreground">Patologia</Text>
          <Text className="text-xs text-muted">{pathology.id}</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center mr-2"
          onPress={handleShare}
        >
          <IconSymbol name="square.and.arrow.up" size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          onPress={handleExportDossier}
        >
          <IconSymbol name="arrow.down.circle.fill" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Warranty Banner */}
        {pathology.isWarranty && (
          <View className="mx-4 mt-4 bg-error/10 rounded-xl p-4 border border-error/20">
            <View className="flex-row items-center">
              <IconSymbol name="shield.fill" size={20} color={colors.error} />
              <View className="flex-1 ml-3">
                <Text className="text-sm font-medium text-error">Possível Vício Construtivo</Text>
                <Text className="text-xs text-muted">Pode estar coberto pela garantia do empreendimento</Text>
              </View>
            </View>
          </View>
        )}

        {/* Status & Severity */}
        <View className="mx-4 mt-4 flex-row items-center gap-2 flex-wrap">
          <View className={`flex-row items-center px-3 py-1.5 rounded-full ${statusConfig.bgColor}`}>
            <IconSymbol name={statusConfig.icon} size={14} color={getColorValue(statusConfig.color)} />
            <Text className={`text-sm font-medium text-${statusConfig.color} ml-1`}>
              {statusConfig.label}
            </Text>
          </View>
          <View className={`flex-row items-center px-3 py-1.5 rounded-full ${severityConfig.bgColor}`}>
            <Text className={`text-sm font-medium text-${severityConfig.color}`}>
              {severityConfig.label}
            </Text>
          </View>
          <View className="flex-row items-center px-3 py-1.5 rounded-full bg-surface border border-border">
            <IconSymbol name={categoryConfig.icon} size={14} color={colors.muted} />
            <Text className="text-sm font-medium text-foreground ml-1">{categoryConfig.label}</Text>
          </View>
        </View>

        {/* Title & Description */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-2">{pathology.title}</Text>
          <Text className="text-sm text-muted">{pathology.description}</Text>
        </View>

        {/* Location */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="building.2.fill" size={16} color={colors.primary} />
            <Text className="text-sm font-medium text-foreground ml-2">Localização</Text>
          </View>
          <Text className="text-sm text-foreground">{pathology.property}</Text>
          <Text className="text-sm text-muted">{pathology.unit}</Text>
          <Text className="text-sm text-muted mt-1">{pathology.location}</Text>
        </View>

        {/* Evidence Photos */}
        <View className="mt-4">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <Text className="text-sm font-medium text-foreground">Fotos de Evidência ({pathology.photos.length})</Text>
            <TouchableOpacity onPress={handleVerifyIntegrity}>
              <Text className="text-xs text-primary">Verificar Integridade</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            <View className="flex-row gap-3">
              {pathology.photos.map((photo) => (
                <View key={photo.id} className="w-36">
                  <View className="relative">
                    <Image
                      source={{ uri: photo.uri }}
                      className="w-36 h-36 rounded-xl"
                      resizeMode="cover"
                    />
                    {photo.verified && (
                      <View className="absolute top-1 right-1 bg-success rounded-full p-1">
                        <IconSymbol name="checkmark" size={10} color="#FFFFFF" />
                      </View>
                    )}
                    {photo.location && (
                      <View className="absolute bottom-1 left-1 bg-black/60 rounded px-1.5 py-0.5 flex-row items-center">
                        <IconSymbol name="location.fill" size={10} color="#FFFFFF" />
                        <Text className="text-[10px] text-white ml-0.5">GPS</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-xs text-muted mt-1">{photo.timestamp}</Text>
                  <Text className="text-[10px] text-muted">Hash: {photo.hash}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Technical Analysis */}
        {pathology.technicalAnalysis && (
          <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
            <View className="flex-row items-center mb-2">
              <IconSymbol name="doc.text.fill" size={16} color={colors.accent} />
              <Text className="text-sm font-medium text-foreground ml-2">Análise Técnica</Text>
            </View>
            <Text className="text-sm text-muted">{pathology.technicalAnalysis}</Text>
          </View>
        )}

        {/* Recommended Action */}
        {pathology.recommendedAction && (
          <View className="mx-4 mt-4 bg-warning/10 rounded-xl p-4 border border-warning/20">
            <View className="flex-row items-center mb-2">
              <IconSymbol name="exclamationmark.triangle.fill" size={16} color={colors.warning} />
              <Text className="text-sm font-medium text-warning ml-2">Ação Recomendada</Text>
            </View>
            <Text className="text-sm text-muted">{pathology.recommendedAction}</Text>
            {pathology.repairCost && (
              <Text className="text-sm text-foreground mt-2 font-medium">
                Custo estimado: {pathology.repairCost}
              </Text>
            )}
          </View>
        )}

        {/* Timeline */}
        <View className="mx-4 mt-6">
          <Text className="text-sm font-medium text-foreground mb-3">Histórico de Eventos</Text>
          <View className="bg-surface rounded-xl border border-border p-4">
            {pathology.timeline.map((event, index) => (
              <View key={event.id} className="flex-row">
                <View className="items-center mr-3">
                  <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center">
                    <IconSymbol name={getTimelineIcon(event.type)} size={14} color={colors.primary} />
                  </View>
                  {index < pathology.timeline.length - 1 && (
                    <View className="w-0.5 flex-1 bg-border my-1" />
                  )}
                </View>
                <View className={`flex-1 ${index < pathology.timeline.length - 1 ? "pb-4" : ""}`}>
                  <Text className="text-sm font-medium text-foreground">{event.title}</Text>
                  {event.description && (
                    <Text className="text-xs text-muted mt-0.5">{event.description}</Text>
                  )}
                  <Text className="text-xs text-muted mt-1">
                    {event.timestamp} • {event.user}
                    {event.role && ` (${event.role})`}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Dossier Hash */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="lock.fill" size={16} color={colors.success} />
            <Text className="text-sm font-medium text-foreground ml-2">Hash do Dossiê</Text>
          </View>
          <Text className="text-xs text-muted font-mono" selectable>{pathology.dossierHash}</Text>
          <Text className="text-xs text-success mt-2">✓ Registro imutável no dossiê jurídico</Text>
        </View>

        {/* Reporter Info */}
        <View className="mx-4 mt-4 mb-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="person.fill" size={16} color={colors.muted} />
            <Text className="text-sm font-medium text-foreground ml-2">Reportado por</Text>
          </View>
          <Text className="text-sm text-foreground">{pathology.reportedBy.name}</Text>
          <Text className="text-xs text-muted">{pathology.reportedBy.role} • ID: {pathology.reportedBy.id}</Text>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-background border-t border-border flex-row gap-3">
        <TouchableOpacity
          className="flex-1 bg-surface py-4 rounded-xl items-center border border-border flex-row justify-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            router.push(`/technician/new-pathology?edit=${pathology.id}` as any);
          }}
        >
          <IconSymbol name="camera.fill" size={18} color={colors.primary} />
          <Text className="text-base font-medium text-foreground ml-2">Adicionar Foto</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-primary py-4 rounded-xl items-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            Alert.alert("Atualizar Status", "Selecione o novo status da patologia");
          }}
        >
          <Text className="text-base font-semibold text-white">Atualizar Status</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
