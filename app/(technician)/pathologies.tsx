import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, FlatList, Modal, Alert } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type PathologySeverity = "low" | "moderate" | "severe" | "critical";
type PathologyStatus = "identified" | "documented" | "under_repair" | "resolved" | "monitoring";
type PathologyCategory = "structural" | "hydraulic" | "electrical" | "finishes" | "waterproofing" | "other";

interface Pathology {
  id: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  location: string;
  category: PathologyCategory;
  severity: PathologySeverity;
  status: PathologyStatus;
  identifiedAt: string;
  updatedAt: string;
  photosCount: number;
  isWarranty: boolean;
  warrantyStatus?: "valid" | "expired" | "pending";
  technician: string;
  ticketId?: string;
}

// Configurações
const SEVERITY_CONFIG: Record<PathologySeverity, { label: string; color: string; bgColor: string; icon: IconSymbolName }> = {
  low: { label: "Leve", color: "success", bgColor: "bg-success/10", icon: "exclamationmark.circle.fill" },
  moderate: { label: "Moderada", color: "warning", bgColor: "bg-warning/10", icon: "exclamationmark.triangle.fill" },
  severe: { label: "Grave", color: "error", bgColor: "bg-error/10", icon: "exclamationmark.octagon.fill" },
  critical: { label: "Crítica", color: "error", bgColor: "bg-error/20", icon: "xmark.octagon.fill" },
};

const STATUS_CONFIG: Record<PathologyStatus, { label: string; color: string }> = {
  identified: { label: "Identificada", color: "warning" },
  documented: { label: "Documentada", color: "accent" },
  under_repair: { label: "Em Reparo", color: "primary" },
  resolved: { label: "Resolvida", color: "success" },
  monitoring: { label: "Monitoramento", color: "muted" },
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
const DEMO_PATHOLOGIES: Pathology[] = [
  {
    id: "pat-001",
    title: "Fissura em viga de concreto",
    description: "Fissura horizontal identificada na viga da varanda, com aproximadamente 2mm de abertura",
    property: "Edifício Grand Palais",
    unit: "Apt 1502",
    location: "Varanda - Viga V12",
    category: "structural",
    severity: "severe",
    status: "documented",
    identifiedAt: "15 Dez 2025",
    updatedAt: "20 Dez 2025",
    photosCount: 12,
    isWarranty: true,
    warrantyStatus: "valid",
    technician: "João Silva",
  },
  {
    id: "pat-002",
    title: "Infiltração na laje do banheiro",
    description: "Manchas de umidade e bolhas na pintura do teto do banheiro social",
    property: "Residencial Mont Blanc",
    unit: "Apt 801",
    location: "Banheiro Social - Teto",
    category: "waterproofing",
    severity: "moderate",
    status: "under_repair",
    identifiedAt: "18 Dez 2025",
    updatedAt: "23 Dez 2025",
    photosCount: 8,
    isWarranty: true,
    warrantyStatus: "valid",
    technician: "João Silva",
    ticketId: "128",
  },
  {
    id: "pat-003",
    title: "Desplacamento de piso cerâmico",
    description: "Peças de porcelanato soltas no piso da cozinha",
    property: "Torre Lumière",
    unit: "Apt 2201",
    location: "Cozinha - Piso",
    category: "finishes",
    severity: "low",
    status: "identified",
    identifiedAt: "22 Dez 2025",
    updatedAt: "22 Dez 2025",
    photosCount: 4,
    isWarranty: false,
    warrantyStatus: "expired",
    technician: "João Silva",
  },
  {
    id: "pat-004",
    title: "Corrosão em tubulação de cobre",
    description: "Pontos de corrosão verde identificados na tubulação de água quente",
    property: "Edifício Grand Palais",
    unit: "Cobertura 2401",
    location: "Shaft Hidráulico - 24º andar",
    category: "hydraulic",
    severity: "moderate",
    status: "monitoring",
    identifiedAt: "10 Dez 2025",
    updatedAt: "24 Dez 2025",
    photosCount: 6,
    isWarranty: true,
    warrantyStatus: "pending",
    technician: "João Silva",
  },
];

export default function PathologiesScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState<PathologySeverity | "all">("all");
  const [showNewModal, setShowNewModal] = useState(false);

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

  const filteredPathologies = DEMO_PATHOLOGIES.filter(pathology => {
    const matchesSearch = pathology.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pathology.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pathology.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = selectedSeverity === "all" || pathology.severity === selectedSeverity;
    return matchesSearch && matchesSeverity;
  });

  const criticalCount = DEMO_PATHOLOGIES.filter(p => p.severity === "severe" || p.severity === "critical").length;
  const warrantyCount = DEMO_PATHOLOGIES.filter(p => p.isWarranty && p.warrantyStatus === "valid").length;

  const renderPathologyCard = ({ item: pathology }: { item: Pathology }) => {
    const severityConfig = SEVERITY_CONFIG[pathology.severity];
    const statusConfig = STATUS_CONFIG[pathology.status];
    const categoryConfig = CATEGORY_CONFIG[pathology.category];

    return (
      <TouchableOpacity
        className="bg-surface rounded-xl p-4 border border-border mb-3 mx-4"
        activeOpacity={0.7}
        onPress={() => {
          handleHaptic();
          router.push(`/technician/pathology/${pathology.id}` as any);
        }}
      >
        {/* Severity Badge */}
        <View className="flex-row items-center justify-between mb-3">
          <View className={`flex-row items-center px-2 py-1 rounded-full ${severityConfig.bgColor}`}>
            <IconSymbol name={severityConfig.icon} size={14} color={getColorValue(severityConfig.color)} />
            <Text className={`text-xs font-medium text-${severityConfig.color} ml-1`}>
              {severityConfig.label}
            </Text>
          </View>
          {pathology.isWarranty && (
            <View className={`flex-row items-center px-2 py-1 rounded-full ${
              pathology.warrantyStatus === "valid" ? "bg-success/10" : 
              pathology.warrantyStatus === "pending" ? "bg-warning/10" : "bg-muted/10"
            }`}>
              <IconSymbol 
                name="shield.fill" 
                size={12} 
                color={
                  pathology.warrantyStatus === "valid" ? colors.success : 
                  pathology.warrantyStatus === "pending" ? colors.warning : colors.muted
                } 
              />
              <Text className={`text-xs font-medium ml-1 ${
                pathology.warrantyStatus === "valid" ? "text-success" : 
                pathology.warrantyStatus === "pending" ? "text-warning" : "text-muted"
              }`}>
                Garantia
              </Text>
            </View>
          )}
        </View>

        {/* Title & Category */}
        <View className="flex-row items-start mb-2">
          <View
            className="w-10 h-10 rounded-lg items-center justify-center mr-3"
            style={{ backgroundColor: `${colors.muted}20` }}
          >
            <IconSymbol name={categoryConfig.icon} size={20} color={colors.muted} />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-foreground" numberOfLines={2}>
              {pathology.title}
            </Text>
            <Text className="text-xs text-muted mt-1">{categoryConfig.label}</Text>
          </View>
        </View>

        {/* Location */}
        <View className="flex-row items-center mb-2">
          <IconSymbol name="location.fill" size={14} color={colors.muted} />
          <Text className="text-sm text-muted ml-2">{pathology.location}</Text>
        </View>

        {/* Property */}
        <View className="flex-row items-center mb-3">
          <IconSymbol name="building.2.fill" size={14} color={colors.muted} />
          <Text className="text-sm text-muted ml-2">{pathology.property}</Text>
          <Text className="text-sm text-muted mx-1">•</Text>
          <Text className="text-sm text-muted">{pathology.unit}</Text>
        </View>

        {/* Footer */}
        <View className="flex-row items-center justify-between pt-3 border-t border-border">
          <View className="flex-row items-center">
            <View
              className="w-2 h-2 rounded-full mr-1"
              style={{ backgroundColor: getColorValue(statusConfig.color) }}
            />
            <Text className="text-xs text-muted">{statusConfig.label}</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <View className="flex-row items-center">
              <IconSymbol name="photo.fill" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-1">{pathology.photosCount}</Text>
            </View>
            <Text className="text-xs text-muted">{pathology.updatedAt}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-6 pt-4 pb-4 flex-row items-start justify-between">
        <View>
          <Text className="text-2xl font-bold text-foreground">Patologias</Text>
          <Text className="text-sm text-muted mt-1">
            {criticalCount} graves • {warrantyCount} em garantia
          </Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-error items-center justify-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            setShowNewModal(true);
          }}
        >
          <IconSymbol name="plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Alert Banner */}
      {criticalCount > 0 && (
        <View className="mx-6 mb-4 bg-error/10 rounded-xl p-3 border border-error/20">
          <View className="flex-row items-center">
            <IconSymbol name="exclamationmark.triangle.fill" size={18} color={colors.error} />
            <Text className="text-sm font-medium text-error ml-2">
              {criticalCount} patologia(s) grave(s) requerem atenção imediata
            </Text>
          </View>
        </View>
      )}

      {/* Search */}
      <View className="px-6 mb-4">
        <View className="bg-surface rounded-xl border border-border flex-row items-center px-4 py-3">
          <IconSymbol name="magnifyingglass" size={18} color={colors.muted} />
          <TextInput
            className="flex-1 ml-3 text-base text-foreground"
            placeholder="Buscar patologias..."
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

      {/* Severity Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        className="mb-4"
      >
        <TouchableOpacity
          className={`px-4 py-2 rounded-full border ${
            selectedSeverity === "all"
              ? "bg-error border-error"
              : "bg-surface border-border"
          }`}
          activeOpacity={0.7}
          onPress={() => {
            handleHaptic();
            setSelectedSeverity("all");
          }}
        >
          <Text
            className={`text-sm font-medium ${
              selectedSeverity === "all" ? "text-white" : "text-foreground"
            }`}
          >
            Todas
          </Text>
        </TouchableOpacity>
        {Object.entries(SEVERITY_CONFIG).map(([key, config]) => (
          <TouchableOpacity
            key={key}
            className={`flex-row items-center px-4 py-2 rounded-full border ${
              selectedSeverity === key
                ? "bg-error border-error"
                : "bg-surface border-border"
            }`}
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              setSelectedSeverity(key as PathologySeverity);
            }}
          >
            <IconSymbol
              name={config.icon}
              size={14}
              color={selectedSeverity === key ? "#FFFFFF" : getColorValue(config.color)}
            />
            <Text
              className={`text-sm font-medium ml-2 ${
                selectedSeverity === key ? "text-white" : "text-foreground"
              }`}
            >
              {config.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Pathologies List */}
      <FlatList
        data={filteredPathologies}
        renderItem={renderPathologyCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View className="items-center py-16">
            <IconSymbol name="exclamationmark.triangle.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhuma patologia encontrada</Text>
          </View>
        }
      />

      {/* New Pathology Modal */}
      <Modal
        visible={showNewModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNewModal(false)}
      >
        <View className="flex-1 bg-background">
          {/* Modal Header */}
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
            <TouchableOpacity onPress={() => setShowNewModal(false)}>
              <Text className="text-base text-muted">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-foreground">Nova Patologia</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView className="flex-1 px-6 pt-6">
            {/* Category Selection */}
            <Text className="text-sm font-medium text-foreground mb-3">Categoria da Patologia</Text>
            <View className="flex-row flex-wrap gap-2 mb-6">
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <TouchableOpacity
                  key={key}
                  className="flex-row items-center px-4 py-3 rounded-xl border border-border bg-surface"
                  activeOpacity={0.7}
                  onPress={() => {
                    handleHaptic();
                    setShowNewModal(false);
                    router.push(`/technician/new-pathology?category=${key}` as any);
                  }}
                >
                  <View className="w-8 h-8 rounded-lg items-center justify-center mr-2 bg-muted/10">
                    <IconSymbol name={config.icon} size={16} color={colors.muted} />
                  </View>
                  <Text className="text-sm font-medium text-foreground">{config.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Warning */}
            <View className="bg-warning/10 rounded-xl p-4 border border-warning/20">
              <View className="flex-row items-start">
                <IconSymbol name="exclamationmark.triangle.fill" size={18} color={colors.warning} />
                <Text className="text-sm text-muted ml-2 flex-1">
                  Ao registrar uma patologia, você deverá obrigatoriamente anexar fotos de evidência 
                  com geolocalização para fins de documentação e dossiê jurídico.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
