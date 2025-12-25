import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, FlatList, Modal } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type AsBuiltStatus = "draft" | "pending_review" | "approved" | "rejected";
type AsBuiltCategory = "hydraulic" | "electrical" | "hvac" | "finishes" | "structure";

interface AsBuiltRecord {
  id: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  category: AsBuiltCategory;
  status: AsBuiltStatus;
  createdAt: string;
  updatedAt: string;
  photosCount: number;
  documentsCount: number;
  technician: string;
  ticketId?: string;
}

// Configurações
const STATUS_CONFIG: Record<AsBuiltStatus, { label: string; color: string; bgColor: string; icon: IconSymbolName }> = {
  draft: { label: "Rascunho", color: "muted", bgColor: "bg-muted/10", icon: "doc.fill" },
  pending_review: { label: "Aguardando Revisão", color: "warning", bgColor: "bg-warning/10", icon: "clock.fill" },
  approved: { label: "Aprovado", color: "success", bgColor: "bg-success/10", icon: "checkmark.circle.fill" },
  rejected: { label: "Rejeitado", color: "error", bgColor: "bg-error/10", icon: "xmark.circle.fill" },
};

const CATEGORY_CONFIG: Record<AsBuiltCategory, { label: string; icon: IconSymbolName; color: string }> = {
  hydraulic: { label: "Hidráulica", icon: "drop.fill", color: "accent" },
  electrical: { label: "Elétrica", icon: "bolt.fill", color: "warning" },
  hvac: { label: "Climatização", icon: "thermometer", color: "primary" },
  finishes: { label: "Acabamentos", icon: "paintbrush.fill", color: "success" },
  structure: { label: "Estrutura", icon: "building.2.fill", color: "muted" },
};

// Dados de demonstração
const DEMO_RECORDS: AsBuiltRecord[] = [
  {
    id: "asb-001",
    title: "Instalação de ponto de água - Cozinha",
    description: "Novo ponto de água instalado para máquina de lavar louça",
    property: "Edifício Grand Palais",
    unit: "Apt 1502",
    category: "hydraulic",
    status: "approved",
    createdAt: "20 Dez 2025",
    updatedAt: "22 Dez 2025",
    photosCount: 8,
    documentsCount: 2,
    technician: "João Silva",
    ticketId: "125",
  },
  {
    id: "asb-002",
    title: "Alteração de circuito elétrico - Sala",
    description: "Adição de novo circuito para ar-condicionado split",
    property: "Residencial Mont Blanc",
    unit: "Apt 801",
    category: "electrical",
    status: "pending_review",
    createdAt: "23 Dez 2025",
    updatedAt: "23 Dez 2025",
    photosCount: 12,
    documentsCount: 3,
    technician: "João Silva",
    ticketId: "129",
  },
  {
    id: "asb-003",
    title: "Substituição de dreno - Ar-condicionado",
    description: "Troca do dreno do ar-condicionado do quarto principal",
    property: "Torre Lumière",
    unit: "Apt 2201",
    category: "hvac",
    status: "draft",
    createdAt: "24 Dez 2025",
    updatedAt: "24 Dez 2025",
    photosCount: 4,
    documentsCount: 0,
    technician: "João Silva",
  },
  {
    id: "asb-004",
    title: "Reparo em revestimento cerâmico",
    description: "Substituição de peças danificadas no piso do banheiro",
    property: "Edifício Grand Palais",
    unit: "Cobertura 2401",
    category: "finishes",
    status: "rejected",
    createdAt: "18 Dez 2025",
    updatedAt: "19 Dez 2025",
    photosCount: 6,
    documentsCount: 1,
    technician: "João Silva",
    ticketId: "120",
  },
];

export default function AsBuiltScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<AsBuiltCategory | "all">("all");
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

  const filteredRecords = DEMO_RECORDS.filter(record => {
    const matchesSearch = record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.property.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || record.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const pendingCount = DEMO_RECORDS.filter(r => r.status === "draft" || r.status === "pending_review").length;

  const renderRecordCard = ({ item: record }: { item: AsBuiltRecord }) => {
    const statusConfig = STATUS_CONFIG[record.status];
    const categoryConfig = CATEGORY_CONFIG[record.category];

    return (
      <TouchableOpacity
        className="bg-surface rounded-xl p-4 border border-border mb-3 mx-4"
        activeOpacity={0.7}
        onPress={() => {
          handleHaptic();
          router.push(`/technician/asbuilt/${record.id}` as any);
        }}
      >
        {/* Header */}
        <View className="flex-row items-start mb-3">
          <View
            className="w-10 h-10 rounded-lg items-center justify-center mr-3"
            style={{ backgroundColor: `${getColorValue(categoryConfig.color)}20` }}
          >
            <IconSymbol name={categoryConfig.icon} size={20} color={getColorValue(categoryConfig.color)} />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-foreground" numberOfLines={2}>
              {record.title}
            </Text>
            <Text className="text-xs text-muted mt-1">{categoryConfig.label}</Text>
          </View>
        </View>

        {/* Property Info */}
        <View className="flex-row items-center mb-3">
          <IconSymbol name="building.2.fill" size={14} color={colors.muted} />
          <Text className="text-sm text-muted ml-2">{record.property}</Text>
          <Text className="text-sm text-muted mx-1">•</Text>
          <Text className="text-sm text-muted">{record.unit}</Text>
        </View>

        {/* Stats */}
        <View className="flex-row items-center gap-4 mb-3">
          <View className="flex-row items-center">
            <IconSymbol name="photo.fill" size={14} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{record.photosCount} fotos</Text>
          </View>
          <View className="flex-row items-center">
            <IconSymbol name="doc.fill" size={14} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{record.documentsCount} docs</Text>
          </View>
          {record.ticketId && (
            <View className="flex-row items-center">
              <IconSymbol name="link" size={14} color={colors.primary} />
              <Text className="text-xs text-primary ml-1">#{record.ticketId}</Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View className="flex-row items-center justify-between pt-3 border-t border-border">
          <View className={`flex-row items-center px-2 py-1 rounded-full ${statusConfig.bgColor}`}>
            <IconSymbol name={statusConfig.icon} size={12} color={getColorValue(statusConfig.color)} />
            <Text className={`text-xs font-medium text-${statusConfig.color} ml-1`}>
              {statusConfig.label}
            </Text>
          </View>
          <Text className="text-xs text-muted">{record.updatedAt}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-6 pt-4 pb-4 flex-row items-start justify-between">
        <View>
          <Text className="text-2xl font-bold text-foreground">Registros As-Built</Text>
          <Text className="text-sm text-muted mt-1">{pendingCount} pendentes de revisão</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-warning items-center justify-center"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            setShowNewModal(true);
          }}
        >
          <IconSymbol name="plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View className="px-6 mb-4">
        <View className="bg-surface rounded-xl border border-border flex-row items-center px-4 py-3">
          <IconSymbol name="magnifyingglass" size={18} color={colors.muted} />
          <TextInput
            className="flex-1 ml-3 text-base text-foreground"
            placeholder="Buscar registros..."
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

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        className="mb-4"
      >
        <TouchableOpacity
          className={`px-4 py-2 rounded-full border ${
            selectedCategory === "all"
              ? "bg-warning border-warning"
              : "bg-surface border-border"
          }`}
          activeOpacity={0.7}
          onPress={() => {
            handleHaptic();
            setSelectedCategory("all");
          }}
        >
          <Text
            className={`text-sm font-medium ${
              selectedCategory === "all" ? "text-white" : "text-foreground"
            }`}
          >
            Todos
          </Text>
        </TouchableOpacity>
        {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
          <TouchableOpacity
            key={key}
            className={`flex-row items-center px-4 py-2 rounded-full border ${
              selectedCategory === key
                ? "bg-warning border-warning"
                : "bg-surface border-border"
            }`}
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              setSelectedCategory(key as AsBuiltCategory);
            }}
          >
            <IconSymbol
              name={config.icon}
              size={14}
              color={selectedCategory === key ? "#FFFFFF" : getColorValue(config.color)}
            />
            <Text
              className={`text-sm font-medium ml-2 ${
                selectedCategory === key ? "text-white" : "text-foreground"
              }`}
            >
              {config.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Records List */}
      <FlatList
        data={filteredRecords}
        renderItem={renderRecordCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View className="items-center py-16">
            <IconSymbol name="doc.badge.clock.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhum registro encontrado</Text>
          </View>
        }
      />

      {/* New As-Built Modal */}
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
            <Text className="text-lg font-semibold text-foreground">Novo Registro As-Built</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView className="flex-1 px-6 pt-6">
            {/* Category Selection */}
            <Text className="text-sm font-medium text-foreground mb-3">Categoria</Text>
            <View className="flex-row flex-wrap gap-2 mb-6">
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <TouchableOpacity
                  key={key}
                  className="flex-row items-center px-4 py-3 rounded-xl border border-border bg-surface"
                  activeOpacity={0.7}
                  onPress={() => {
                    handleHaptic();
                    setShowNewModal(false);
                    router.push(`/technician/new-asbuilt?category=${key}` as any);
                  }}
                >
                  <View
                    className="w-8 h-8 rounded-lg items-center justify-center mr-2"
                    style={{ backgroundColor: `${getColorValue(config.color)}20` }}
                  >
                    <IconSymbol name={config.icon} size={16} color={getColorValue(config.color)} />
                  </View>
                  <Text className="text-sm font-medium text-foreground">{config.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Info */}
            <View className="bg-surface rounded-xl p-4 border border-border">
              <View className="flex-row items-start">
                <IconSymbol name="info.circle.fill" size={18} color={colors.accent} />
                <Text className="text-sm text-muted ml-2 flex-1">
                  Selecione a categoria do registro As-Built. Você poderá adicionar fotos, 
                  documentos técnicos e vincular a um ticket existente.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
