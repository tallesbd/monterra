import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Dados de demonstração das garantias
const WARRANTIES_DATA = [
  {
    id: "1",
    item: "Ar-Condicionado Split Inverter 24000 BTUs",
    brand: "Daikin",
    model: "FTKC24TV",
    unit: "Unidade 1205 - Torre Norte",
    category: "Climatização",
    warrantyYears: 5,
    purchaseDate: "2024-06-15",
    expiryDate: "2029-06-15",
    invoiceNumber: "NF-45678",
    photos: 3,
    status: "active",
    supplier: "Clima Tech Ltda",
    serialNumber: "DKN2024061512345",
  },
  {
    id: "2",
    item: "Porcelanato Portinari 90x90 Polido",
    brand: "Portinari",
    model: "Bianco Paonazzo",
    unit: "Áreas Comuns - Hall",
    category: "Revestimentos",
    warrantyYears: 10,
    purchaseDate: "2024-03-20",
    expiryDate: "2034-03-20",
    invoiceNumber: "NF-34521",
    photos: 5,
    status: "active",
    supplier: "Cerâmica Center",
    serialNumber: "LOTE-2024032015",
  },
  {
    id: "3",
    item: "Elevador Social Thyssenkrupp",
    brand: "Thyssenkrupp",
    model: "Synergy 200",
    unit: "Torre Norte",
    category: "Equipamentos",
    warrantyYears: 2,
    purchaseDate: "2023-11-10",
    expiryDate: "2025-11-10",
    invoiceNumber: "NF-28934",
    photos: 8,
    status: "expiring",
    supplier: "Thyssenkrupp Elevadores",
    serialNumber: "TK2023111098765",
  },
  {
    id: "4",
    item: "Bomba Pressurizadora Schneider",
    brand: "Schneider",
    model: "BC-98 1.5CV",
    unit: "Casa de Máquinas",
    category: "Hidráulica",
    warrantyYears: 3,
    purchaseDate: "2024-01-08",
    expiryDate: "2027-01-08",
    invoiceNumber: "NF-31245",
    photos: 4,
    status: "active",
    supplier: "Hidro Bombas SP",
    serialNumber: "SCH2024010854321",
  },
  {
    id: "5",
    item: "Quadro Elétrico Geral QDG",
    brand: "Siemens",
    model: "SIVACON S8",
    unit: "Subestação",
    category: "Elétrica",
    warrantyYears: 2,
    purchaseDate: "2023-08-22",
    expiryDate: "2025-08-22",
    invoiceNumber: "NF-25678",
    photos: 6,
    status: "expiring",
    supplier: "Siemens Brasil",
    serialNumber: "SIE2023082267890",
  },
];

const CATEGORIES = [
  "Todos",
  "Climatização",
  "Revestimentos",
  "Equipamentos",
  "Hidráulica",
  "Elétrica",
  "Esquadrias",
  "Automação",
];

type WarrantyStatus = "all" | "active" | "expiring" | "expired";

export default function BuilderWarrantiesScreen() {
  const router = useRouter();
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [selectedStatus, setSelectedStatus] = useState<WarrantyStatus>("all");

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const filteredWarranties = WARRANTIES_DATA.filter((warranty) => {
    const matchesSearch =
      warranty.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
      warranty.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      warranty.unit.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "Todos" || warranty.category === selectedCategory;
    const matchesStatus =
      selectedStatus === "all" || warranty.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return colors.success;
      case "expiring":
        return colors.warning;
      case "expired":
        return colors.error;
      default:
        return colors.muted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Ativa";
      case "expiring":
        return "Vencendo";
      case "expired":
        return "Vencida";
      default:
        return status;
    }
  };

  const getDaysToExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const statusFilters: { key: WarrantyStatus; label: string }[] = [
    { key: "all", label: "Todas" },
    { key: "active", label: "Ativas" },
    { key: "expiring", label: "Vencendo" },
    { key: "expired", label: "Vencidas" },
  ];

  // Summary stats
  const activeCount = WARRANTIES_DATA.filter((w) => w.status === "active").length;
  const expiringCount = WARRANTIES_DATA.filter((w) => w.status === "expiring").length;
  const totalPhotos = WARRANTIES_DATA.reduce((sum, w) => sum + w.photos, 0);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Garantias
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Gestão de garantias e documentação
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="checkmark.shield.fill" size={20} color={colors.success} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {activeCount}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Ativas
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="exclamationmark.triangle.fill" size={20} color={colors.warning} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {expiringCount}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Vencendo
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="camera.fill" size={20} color={colors.primary} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {totalPhotos}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Fotos
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Buscar item, marca ou unidade..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <IconSymbol name="xmark.circle.fill" size={20} color={colors.muted} />
            </Pressable>
          )}
        </View>

        {/* Status Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {statusFilters.map((filter) => (
            <Pressable
              key={filter.key}
              onPress={() => {
                handleHaptic();
                setSelectedStatus(filter.key);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    selectedStatus === filter.key ? colors.primary : colors.surface,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color: selectedStatus === filter.key ? "#FFFFFF" : colors.foreground,
                  },
                ]}
              >
                {filter.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((category) => (
            <Pressable
              key={category}
              onPress={() => {
                handleHaptic();
                setSelectedCategory(category);
              }}
              style={[
                styles.categoryChip,
                {
                  backgroundColor:
                    selectedCategory === category
                      ? colors.primary + "20"
                      : "transparent",
                  borderColor:
                    selectedCategory === category ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  {
                    color:
                      selectedCategory === category ? colors.primary : colors.muted,
                  },
                ]}
              >
                {category}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Warranties List */}
        <View style={styles.warrantiesList}>
          {filteredWarranties.map((warranty) => {
            const daysToExpiry = getDaysToExpiry(warranty.expiryDate);
            
            return (
              <Pressable
                key={warranty.id}
                onPress={() => {
                  handleHaptic();
                  router.push(`/builder/warranty/${warranty.id}` as any);
                }}
                style={({ pressed }) => [
                  styles.warrantyCard,
                  { backgroundColor: colors.surface },
                  pressed && { opacity: 0.8 },
                ]}
              >
                {/* Header */}
                <View style={styles.warrantyHeader}>
                  <View style={styles.warrantyInfo}>
                    <Text style={[styles.warrantyItem, { color: colors.foreground }]}>
                      {warranty.item}
                    </Text>
                    <Text style={[styles.warrantyBrand, { color: colors.primary }]}>
                      {warranty.brand} - {warranty.model}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(warranty.status) + "20" },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: getStatusColor(warranty.status) },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(warranty.status) },
                      ]}
                    >
                      {getStatusLabel(warranty.status)}
                    </Text>
                  </View>
                </View>

                {/* Location */}
                <View style={styles.warrantyLocation}>
                  <IconSymbol name="location.fill" size={14} color={colors.muted} />
                  <Text style={[styles.warrantyLocationText, { color: colors.muted }]}>
                    {warranty.unit}
                  </Text>
                </View>

                {/* Details Grid */}
                <View style={styles.detailsGrid}>
                  <View style={styles.detailItem}>
                    <Text style={[styles.detailLabel, { color: colors.muted }]}>
                      Categoria
                    </Text>
                    <Text style={[styles.detailValue, { color: colors.foreground }]}>
                      {warranty.category}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={[styles.detailLabel, { color: colors.muted }]}>
                      Garantia
                    </Text>
                    <Text style={[styles.detailValue, { color: colors.foreground }]}>
                      {warranty.warrantyYears} anos
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={[styles.detailLabel, { color: colors.muted }]}>
                      Vencimento
                    </Text>
                    <Text
                      style={[
                        styles.detailValue,
                        {
                          color:
                            daysToExpiry < 90
                              ? colors.warning
                              : colors.foreground,
                        },
                      ]}
                    >
                      {new Date(warranty.expiryDate).toLocaleDateString("pt-BR")}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={[styles.detailLabel, { color: colors.muted }]}>
                      NF
                    </Text>
                    <Text style={[styles.detailValue, { color: colors.foreground }]}>
                      {warranty.invoiceNumber}
                    </Text>
                  </View>
                </View>

                {/* Footer */}
                <View style={styles.warrantyFooter}>
                  <View style={styles.footerLeft}>
                    <View style={styles.photoIndicator}>
                      <IconSymbol name="camera.fill" size={14} color={colors.primary} />
                      <Text style={[styles.photoCount, { color: colors.primary }]}>
                        {warranty.photos} fotos
                      </Text>
                    </View>
                    <Text style={[styles.serialNumber, { color: colors.muted }]}>
                      S/N: {warranty.serialNumber}
                    </Text>
                  </View>
                  <View style={styles.footerRight}>
                    {daysToExpiry > 0 ? (
                      <Text
                        style={[
                          styles.daysToExpiry,
                          {
                            color:
                              daysToExpiry < 90
                                ? colors.warning
                                : colors.success,
                          },
                        ]}
                      >
                        {daysToExpiry} dias restantes
                      </Text>
                    ) : (
                      <Text style={[styles.daysToExpiry, { color: colors.error }]}>
                        Vencida há {Math.abs(daysToExpiry)} dias
                      </Text>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {filteredWarranties.length === 0 && (
          <View style={styles.emptyState}>
            <IconSymbol name="checkmark.shield.fill" size={48} color={colors.muted} />
            <Text style={[styles.emptyStateText, { color: colors.muted }]}>
              Nenhuma garantia encontrada
            </Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB - New Warranty */}
      <Pressable
        onPress={() => {
          handleHaptic();
          router.push("/builder/new-warranty" as any);
        }}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.primary },
          pressed && { opacity: 0.9, transform: [{ scale: 0.95 }] },
        ]}
      >
        <IconSymbol name="plus" size={24} color="#FFFFFF" />
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    gap: 6,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "700",
  },
  summaryLabel: {
    fontSize: 11,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filtersContainer: {
    paddingBottom: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  categoriesContainer: {
    paddingBottom: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  warrantiesList: {
    gap: 12,
  },
  warrantyCard: {
    padding: 16,
    borderRadius: 16,
  },
  warrantyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  warrantyInfo: {
    flex: 1,
    marginRight: 12,
  },
  warrantyItem: {
    fontSize: 15,
    fontWeight: "600",
  },
  warrantyBrand: {
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  warrantyLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  warrantyLocationText: {
    fontSize: 13,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  detailItem: {
    width: "45%",
  },
  detailLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "500",
  },
  warrantyFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  footerLeft: {
    gap: 4,
  },
  photoIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  photoCount: {
    fontSize: 12,
    fontWeight: "500",
  },
  serialNumber: {
    fontSize: 11,
  },
  footerRight: {},
  daysToExpiry: {
    fontSize: 12,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyStateText: {
    fontSize: 16,
  },
  fab: {
    position: "absolute",
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
