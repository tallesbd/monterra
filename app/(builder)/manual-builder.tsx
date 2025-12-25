import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Switch,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Seções do manual que podem ser geradas automaticamente
const MANUAL_SECTIONS = [
  {
    id: "property",
    title: "Dados do Imóvel",
    description: "Informações gerais do empreendimento",
    icon: "building.2.fill",
    sources: ["Cadastro do projeto"],
    autoGenerate: true,
    items: 12,
  },
  {
    id: "structure",
    title: "Estrutura",
    description: "Fundação, pilares, vigas e lajes",
    icon: "square.stack.3d.down.right.fill",
    sources: ["Etapas de obra", "Fotos de execução"],
    autoGenerate: true,
    items: 28,
  },
  {
    id: "hydraulic",
    title: "Instalações Hidráulicas",
    description: "Água fria, quente, esgoto e pluvial",
    icon: "drop.fill",
    sources: ["Etapas de obra", "Notas fiscais", "Garantias"],
    autoGenerate: true,
    items: 45,
  },
  {
    id: "electrical",
    title: "Instalações Elétricas",
    description: "Quadros, circuitos e iluminação",
    icon: "bolt.fill",
    sources: ["Etapas de obra", "Notas fiscais", "Garantias"],
    autoGenerate: true,
    items: 38,
  },
  {
    id: "hvac",
    title: "Climatização",
    description: "Ar-condicionado e ventilação",
    icon: "snowflake",
    sources: ["Notas fiscais", "Garantias", "Manuais fabricante"],
    autoGenerate: true,
    items: 24,
  },
  {
    id: "finishing",
    title: "Acabamentos",
    description: "Revestimentos, pintura e esquadrias",
    icon: "paintbrush.fill",
    sources: ["Etapas de obra", "Notas fiscais"],
    autoGenerate: true,
    items: 56,
  },
  {
    id: "equipment",
    title: "Equipamentos",
    description: "Elevadores, bombas e geradores",
    icon: "gearshape.fill",
    sources: ["Notas fiscais", "Garantias", "Manuais fabricante"],
    autoGenerate: true,
    items: 18,
  },
  {
    id: "warranties",
    title: "Garantias",
    description: "Consolidado de todas as garantias",
    icon: "checkmark.shield.fill",
    sources: ["Notas fiscais", "Garantias"],
    autoGenerate: true,
    items: 89,
  },
  {
    id: "maintenance",
    title: "Plano de Manutenção",
    description: "Cronograma preventivo recomendado",
    icon: "calendar",
    sources: ["NBR 5674", "Recomendações fabricantes"],
    autoGenerate: true,
    items: 42,
  },
  {
    id: "suppliers",
    title: "Fornecedores",
    description: "Contatos e informações de assistência",
    icon: "person.2.fill",
    sources: ["Notas fiscais", "Cadastro fornecedores"],
    autoGenerate: true,
    items: 34,
  },
];

// Dados de progresso da geração
const GENERATION_STATS = {
  totalPhotos: 847,
  totalInvoices: 156,
  totalWarranties: 89,
  totalPhases: 24,
  completionPercentage: 92,
};

export default function ManualBuilderScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selectedSections, setSelectedSections] = useState<string[]>(
    MANUAL_SECTIONS.map((s) => s.id)
  );
  const [includePhotos, setIncludePhotos] = useState(true);
  const [includeInvoices, setIncludeInvoices] = useState(true);
  const [includeQRCodes, setIncludeQRCodes] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const toggleSection = (sectionId: string) => {
    handleHaptic();
    if (selectedSections.includes(sectionId)) {
      setSelectedSections(selectedSections.filter((id) => id !== sectionId));
    } else {
      setSelectedSections([...selectedSections, sectionId]);
    }
  };

  const selectAll = () => {
    handleHaptic();
    setSelectedSections(MANUAL_SECTIONS.map((s) => s.id));
  };

  const deselectAll = () => {
    handleHaptic();
    setSelectedSections([]);
  };

  const startGeneration = () => {
    handleHaptic();
    setIsGenerating(true);
    setGenerationProgress(0);

    // Simulate generation progress
    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          router.push("/builder/manual-preview" as any);
          return 100;
        }
        return prev + 5;
      });
    }, 200);
  };

  const totalItems = MANUAL_SECTIONS.filter((s) =>
    selectedSections.includes(s.id)
  ).reduce((sum, s) => sum + s.items, 0);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Composição do Manual
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Geração automática a partir dos registros
          </Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="camera.fill" size={18} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {GENERATION_STATS.totalPhotos}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Fotos</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="doc.text.fill" size={18} color={colors.success} />
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {GENERATION_STATS.totalInvoices}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>NFs</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="checkmark.shield.fill" size={18} color={colors.warning} />
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {GENERATION_STATS.totalWarranties}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Garantias</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <IconSymbol name="flag.fill" size={18} color={colors.error} />
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {GENERATION_STATS.totalPhases}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Etapas</Text>
          </View>
        </View>

        {/* Completion Progress */}
        <View style={[styles.completionCard, { backgroundColor: colors.primary + "10" }]}>
          <View style={styles.completionHeader}>
            <Text style={[styles.completionTitle, { color: colors.primary }]}>
              Completude dos Dados
            </Text>
            <Text style={[styles.completionPercentage, { color: colors.primary }]}>
              {GENERATION_STATS.completionPercentage}%
            </Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.primary + "30" }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${GENERATION_STATS.completionPercentage}%`,
                },
              ]}
            />
          </View>
          <Text style={[styles.completionHint, { color: colors.muted }]}>
            Dados suficientes para gerar o manual completo
          </Text>
        </View>

        {/* Options */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Opções de Geração
          </Text>

          <View style={[styles.optionCard, { backgroundColor: colors.surface }]}>
            <View style={styles.optionInfo}>
              <IconSymbol name="camera.fill" size={20} color={colors.primary} />
              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, { color: colors.foreground }]}>
                  Incluir Fotos
                </Text>
                <Text style={[styles.optionDescription, { color: colors.muted }]}>
                  Adiciona fotos de execução e evidências
                </Text>
              </View>
            </View>
            <Switch
              value={includePhotos}
              onValueChange={setIncludePhotos}
              trackColor={{ false: colors.border, true: colors.primary + "60" }}
              thumbColor={includePhotos ? colors.primary : colors.muted}
            />
          </View>

          <View style={[styles.optionCard, { backgroundColor: colors.surface }]}>
            <View style={styles.optionInfo}>
              <IconSymbol name="doc.text.fill" size={20} color={colors.success} />
              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, { color: colors.foreground }]}>
                  Incluir Notas Fiscais
                </Text>
                <Text style={[styles.optionDescription, { color: colors.muted }]}>
                  Anexa cópias das NFs por seção
                </Text>
              </View>
            </View>
            <Switch
              value={includeInvoices}
              onValueChange={setIncludeInvoices}
              trackColor={{ false: colors.border, true: colors.success + "60" }}
              thumbColor={includeInvoices ? colors.success : colors.muted}
            />
          </View>

          <View style={[styles.optionCard, { backgroundColor: colors.surface }]}>
            <View style={styles.optionInfo}>
              <IconSymbol name="qrcode" size={20} color={colors.warning} />
              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, { color: colors.foreground }]}>
                  QR Codes de Acesso
                </Text>
                <Text style={[styles.optionDescription, { color: colors.muted }]}>
                  Links para documentos digitais
                </Text>
              </View>
            </View>
            <Switch
              value={includeQRCodes}
              onValueChange={setIncludeQRCodes}
              trackColor={{ false: colors.border, true: colors.warning + "60" }}
              thumbColor={includeQRCodes ? colors.warning : colors.muted}
            />
          </View>
        </View>

        {/* Sections Selection */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Seções do Manual
            </Text>
            <View style={styles.selectionButtons}>
              <Pressable onPress={selectAll}>
                <Text style={[styles.selectionButton, { color: colors.primary }]}>
                  Todas
                </Text>
              </Pressable>
              <Text style={[styles.selectionDivider, { color: colors.muted }]}>|</Text>
              <Pressable onPress={deselectAll}>
                <Text style={[styles.selectionButton, { color: colors.muted }]}>
                  Nenhuma
                </Text>
              </Pressable>
            </View>
          </View>

          {MANUAL_SECTIONS.map((section) => {
            const isSelected = selectedSections.includes(section.id);
            return (
              <Pressable
                key={section.id}
                onPress={() => toggleSection(section.id)}
                style={[
                  styles.sectionCard,
                  {
                    backgroundColor: isSelected
                      ? colors.primary + "10"
                      : colors.surface,
                    borderColor: isSelected ? colors.primary : "transparent",
                  },
                ]}
              >
                <View style={styles.sectionCardLeft}>
                  <View
                    style={[
                      styles.sectionIcon,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : colors.muted + "30",
                      },
                    ]}
                  >
                    <IconSymbol
                      name={section.icon as any}
                      size={18}
                      color={isSelected ? "#FFFFFF" : colors.muted}
                    />
                  </View>
                  <View style={styles.sectionInfo}>
                    <Text
                      style={[
                        styles.sectionCardTitle,
                        { color: colors.foreground },
                      ]}
                    >
                      {section.title}
                    </Text>
                    <Text
                      style={[
                        styles.sectionCardDescription,
                        { color: colors.muted },
                      ]}
                    >
                      {section.description}
                    </Text>
                    <View style={styles.sourcesRow}>
                      {section.sources.map((source, index) => (
                        <View
                          key={index}
                          style={[
                            styles.sourceTag,
                            { backgroundColor: colors.background },
                          ]}
                        >
                          <Text
                            style={[styles.sourceTagText, { color: colors.muted }]}
                          >
                            {source}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
                <View style={styles.sectionCardRight}>
                  <Text style={[styles.itemCount, { color: colors.primary }]}>
                    {section.items}
                  </Text>
                  <Text style={[styles.itemLabel, { color: colors.muted }]}>
                    itens
                  </Text>
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : "transparent",
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    {isSelected && (
                      <IconSymbol name="checkmark" size={14} color="#FFFFFF" />
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Seções selecionadas
            </Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {selectedSections.length} de {MANUAL_SECTIONS.length}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Total de itens
            </Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {totalItems} itens
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Páginas estimadas
            </Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              ~{Math.ceil(totalItems * 0.8)} páginas
            </Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Generation Progress Overlay */}
      {isGenerating && (
        <View style={[styles.overlay, { backgroundColor: "rgba(0,0,0,0.7)" }]}>
          <View style={[styles.progressCard, { backgroundColor: colors.background }]}>
            <IconSymbol name="doc.text.fill" size={40} color={colors.primary} />
            <Text style={[styles.progressTitle, { color: colors.foreground }]}>
              Gerando Manual
            </Text>
            <View style={[styles.progressBarLarge, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.progressFillLarge,
                  { backgroundColor: colors.primary, width: `${generationProgress}%` },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: colors.muted }]}>
              {generationProgress}% concluído
            </Text>
          </View>
        </View>
      )}

      {/* Generate Button */}
      <View style={[styles.bottomNav, { backgroundColor: colors.background }]}>
        <Pressable
          onPress={startGeneration}
          disabled={selectedSections.length === 0 || isGenerating}
          style={({ pressed }) => [
            styles.generateButton,
            {
              backgroundColor:
                selectedSections.length === 0 ? colors.muted : colors.primary,
            },
            pressed && { opacity: 0.9 },
          ]}
        >
          <IconSymbol name="doc.text.fill" size={22} color="#FFFFFF" />
          <Text style={styles.generateButtonText}>
            Gerar Manual ({selectedSections.length} seções)
          </Text>
        </Pressable>
      </View>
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
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 10,
  },
  completionCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 24,
  },
  completionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  completionTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  completionPercentage: {
    fontSize: 18,
    fontWeight: "700",
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  completionHint: {
    fontSize: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  selectionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selectionButton: {
    fontSize: 14,
    fontWeight: "500",
  },
  selectionDivider: {
    fontSize: 14,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  optionInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: "500",
  },
  optionDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
  },
  sectionCardLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
    gap: 12,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionInfo: {
    flex: 1,
  },
  sectionCardTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  sectionCardDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  sourcesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  sourceTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sourceTagText: {
    fontSize: 10,
  },
  sectionCardRight: {
    alignItems: "center",
    gap: 2,
  },
  itemCount: {
    fontSize: 18,
    fontWeight: "700",
  },
  itemLabel: {
    fontSize: 10,
    marginBottom: 6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCard: {
    padding: 16,
    borderRadius: 14,
    gap: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  progressCard: {
    padding: 32,
    borderRadius: 20,
    alignItems: "center",
    gap: 16,
    width: "80%",
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  progressBarLarge: {
    width: "100%",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFillLarge: {
    height: "100%",
    borderRadius: 5,
  },
  progressText: {
    fontSize: 14,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    gap: 10,
  },
  generateButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});
