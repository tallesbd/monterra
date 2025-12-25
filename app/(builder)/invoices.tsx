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

// Dados de demonstração das notas fiscais
const INVOICES_DATA = [
  {
    id: "1",
    number: "NF-45678",
    supplier: "Daikin Brasil Ltda",
    cnpj: "12.345.678/0001-90",
    issueDate: "2024-06-15",
    totalValue: 45890.00,
    project: "Residencial Luxo Tower",
    items: [
      { name: "Ar-Condicionado Split Inverter 24000 BTUs", qty: 12, warranty: 5 },
      { name: "Ar-Condicionado Split Inverter 18000 BTUs", qty: 8, warranty: 5 },
    ],
    status: "verified",
    attachments: 2,
  },
  {
    id: "2",
    number: "NF-34521",
    supplier: "Portinari Revestimentos S.A.",
    cnpj: "23.456.789/0001-01",
    issueDate: "2024-03-20",
    totalValue: 128750.00,
    project: "Residencial Luxo Tower",
    items: [
      { name: "Porcelanato Bianco Paonazzo 90x90", qty: 450, warranty: 10 },
      { name: "Porcelanato Grigio Carnico 60x120", qty: 280, warranty: 10 },
    ],
    status: "verified",
    attachments: 3,
  },
  {
    id: "3",
    number: "NF-28934",
    supplier: "Thyssenkrupp Elevadores S.A.",
    cnpj: "34.567.890/0001-12",
    issueDate: "2023-11-10",
    totalValue: 890000.00,
    project: "Residencial Luxo Tower",
    items: [
      { name: "Elevador Social Synergy 200", qty: 4, warranty: 2 },
      { name: "Elevador de Serviço Synergy 150", qty: 2, warranty: 2 },
    ],
    status: "expiring",
    attachments: 5,
  },
  {
    id: "4",
    number: "NF-31245",
    supplier: "Schneider Electric Brasil",
    cnpj: "45.678.901/0001-23",
    issueDate: "2024-01-08",
    totalValue: 67890.00,
    project: "Residencial Luxo Tower",
    items: [
      { name: "Bomba Pressurizadora BC-98 1.5CV", qty: 6, warranty: 3 },
      { name: "Quadro de Comando Automático", qty: 6, warranty: 3 },
    ],
    status: "verified",
    attachments: 2,
  },
  {
    id: "5",
    number: "NF-25678",
    supplier: "Siemens Brasil Ltda",
    cnpj: "56.789.012/0001-34",
    issueDate: "2023-08-22",
    totalValue: 234560.00,
    project: "Residencial Luxo Tower",
    items: [
      { name: "Quadro Elétrico Geral QDG SIVACON S8", qty: 2, warranty: 2 },
      { name: "Disjuntores de Média Tensão", qty: 12, warranty: 2 },
    ],
    status: "expiring",
    attachments: 4,
  },
  {
    id: "6",
    number: "NF-52341",
    supplier: "Docol Metais Sanitários",
    cnpj: "67.890.123/0001-45",
    issueDate: "2024-05-12",
    totalValue: 89450.00,
    project: "Residencial Luxo Tower",
    items: [
      { name: "Torneira Monocomando Bica Alta", qty: 144, warranty: 5 },
      { name: "Chuveiro Acqua Plus", qty: 144, warranty: 5 },
      { name: "Válvula de Descarga Hydra Max", qty: 144, warranty: 5 },
    ],
    status: "verified",
    attachments: 3,
  },
];

type InvoiceStatus = "all" | "verified" | "pending" | "expiring";

export default function BuilderInvoicesScreen() {
  const router = useRouter();
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<InvoiceStatus>("all");

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const filteredInvoices = INVOICES_DATA.filter((invoice) => {
    const matchesSearch =
      invoice.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.supplier.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      selectedStatus === "all" || invoice.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified":
        return colors.success;
      case "pending":
        return colors.warning;
      case "expiring":
        return colors.error;
      default:
        return colors.muted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "verified":
        return "Verificada";
      case "pending":
        return "Pendente";
      case "expiring":
        return "Garantia Vencendo";
      default:
        return status;
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const statusFilters: { key: InvoiceStatus; label: string }[] = [
    { key: "all", label: "Todas" },
    { key: "verified", label: "Verificadas" },
    { key: "pending", label: "Pendentes" },
    { key: "expiring", label: "Vencendo" },
  ];

  // Summary stats
  const totalValue = INVOICES_DATA.reduce((sum, inv) => sum + inv.totalValue, 0);
  const totalItems = INVOICES_DATA.reduce(
    (sum, inv) => sum + inv.items.reduce((s, i) => s + i.qty, 0),
    0
  );
  const expiringCount = INVOICES_DATA.filter((inv) => inv.status === "expiring").length;

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Notas Fiscais
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Banco de dados de garantias de fabricantes
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="doc.text.fill" size={20} color={colors.primary} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {INVOICES_DATA.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Notas
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="cube.fill" size={20} color={colors.success} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {totalItems}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Itens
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
        </View>

        {/* Total Value Card */}
        <View style={[styles.totalValueCard, { backgroundColor: colors.primary + "10" }]}>
          <View style={styles.totalValueContent}>
            <Text style={[styles.totalValueLabel, { color: colors.primary }]}>
              Valor Total em Garantias
            </Text>
            <Text style={[styles.totalValueAmount, { color: colors.primary }]}>
              {formatCurrency(totalValue)}
            </Text>
          </View>
          <IconSymbol name="shield.fill" size={40} color={colors.primary + "40"} />
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Buscar por número ou fornecedor..."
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

        {/* Invoices List */}
        <View style={styles.invoicesList}>
          {filteredInvoices.map((invoice) => (
            <Pressable
              key={invoice.id}
              onPress={() => {
                handleHaptic();
                router.push(`/builder/invoice/${invoice.id}` as any);
              }}
              style={({ pressed }) => [
                styles.invoiceCard,
                { backgroundColor: colors.surface },
                pressed && { opacity: 0.8 },
              ]}
            >
              {/* Header */}
              <View style={styles.invoiceHeader}>
                <View style={styles.invoiceInfo}>
                  <View style={styles.invoiceNumberRow}>
                    <IconSymbol name="doc.text.fill" size={18} color={colors.primary} />
                    <Text style={[styles.invoiceNumber, { color: colors.foreground }]}>
                      {invoice.number}
                    </Text>
                  </View>
                  <Text style={[styles.invoiceSupplier, { color: colors.muted }]}>
                    {invoice.supplier}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(invoice.status) + "20" },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: getStatusColor(invoice.status) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(invoice.status) },
                    ]}
                  >
                    {getStatusLabel(invoice.status)}
                  </Text>
                </View>
              </View>

              {/* CNPJ */}
              <Text style={[styles.cnpj, { color: colors.muted }]}>
                CNPJ: {invoice.cnpj}
              </Text>

              {/* Items Preview */}
              <View style={[styles.itemsPreview, { backgroundColor: colors.background }]}>
                {invoice.items.slice(0, 2).map((item, index) => (
                  <View key={index} style={styles.itemRow}>
                    <Text
                      style={[styles.itemName, { color: colors.foreground }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <View style={styles.itemDetails}>
                      <Text style={[styles.itemQty, { color: colors.muted }]}>
                        Qtd: {item.qty}
                      </Text>
                      <Text style={[styles.itemWarranty, { color: colors.primary }]}>
                        {item.warranty} anos
                      </Text>
                    </View>
                  </View>
                ))}
                {invoice.items.length > 2 && (
                  <Text style={[styles.moreItems, { color: colors.primary }]}>
                    +{invoice.items.length - 2} itens
                  </Text>
                )}
              </View>

              {/* Footer */}
              <View style={styles.invoiceFooter}>
                <View style={styles.footerLeft}>
                  <Text style={[styles.invoiceDate, { color: colors.muted }]}>
                    {new Date(invoice.issueDate).toLocaleDateString("pt-BR")}
                  </Text>
                  <View style={styles.attachmentsIndicator}>
                    <IconSymbol name="paperclip" size={14} color={colors.muted} />
                    <Text style={[styles.attachmentsCount, { color: colors.muted }]}>
                      {invoice.attachments}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.invoiceValue, { color: colors.foreground }]}>
                  {formatCurrency(invoice.totalValue)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        {filteredInvoices.length === 0 && (
          <View style={styles.emptyState}>
            <IconSymbol name="doc.text.fill" size={48} color={colors.muted} />
            <Text style={[styles.emptyStateText, { color: colors.muted }]}>
              Nenhuma nota fiscal encontrada
            </Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB - New Invoice */}
      <Pressable
        onPress={() => {
          handleHaptic();
          router.push("/builder/new-invoice" as any);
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
    marginBottom: 12,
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
  totalValueCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  totalValueContent: {
    flex: 1,
  },
  totalValueLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 4,
  },
  totalValueAmount: {
    fontSize: 24,
    fontWeight: "700",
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
    paddingBottom: 16,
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
  invoicesList: {
    gap: 12,
  },
  invoiceCard: {
    padding: 16,
    borderRadius: 16,
  },
  invoiceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  invoiceInfo: {
    flex: 1,
    marginRight: 12,
  },
  invoiceNumberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  invoiceNumber: {
    fontSize: 17,
    fontWeight: "700",
  },
  invoiceSupplier: {
    fontSize: 14,
    marginTop: 4,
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
  cnpj: {
    fontSize: 12,
    marginBottom: 12,
  },
  itemsPreview: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    gap: 8,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemName: {
    fontSize: 13,
    flex: 1,
    marginRight: 12,
  },
  itemDetails: {
    flexDirection: "row",
    gap: 12,
  },
  itemQty: {
    fontSize: 12,
  },
  itemWarranty: {
    fontSize: 12,
    fontWeight: "600",
  },
  moreItems: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 4,
  },
  invoiceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  invoiceDate: {
    fontSize: 13,
  },
  attachmentsIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  attachmentsCount: {
    fontSize: 12,
  },
  invoiceValue: {
    fontSize: 16,
    fontWeight: "700",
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
