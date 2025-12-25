import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Dados de demonstração das etapas de obra
const CONSTRUCTION_PHASES = [
  {
    id: "1",
    name: "Fundação",
    status: "completed",
    progress: 100,
    startDate: "2022-03-15",
    endDate: "2022-06-30",
    responsible: "Eng. Carlos Mendes",
    processes: 12,
    photos: 48,
    documents: 8,
  },
  {
    id: "2",
    name: "Estrutura",
    status: "completed",
    progress: 100,
    startDate: "2022-07-01",
    endDate: "2023-03-15",
    responsible: "Eng. Roberto Silva",
    processes: 24,
    photos: 156,
    documents: 15,
  },
  {
    id: "3",
    name: "Alvenaria",
    status: "completed",
    progress: 100,
    startDate: "2023-03-16",
    endDate: "2023-09-30",
    responsible: "Mestre João Oliveira",
    processes: 18,
    photos: 92,
    documents: 6,
  },
  {
    id: "4",
    name: "Instalações Hidráulicas",
    status: "completed",
    progress: 100,
    startDate: "2023-10-01",
    endDate: "2024-04-30",
    responsible: "Eng. Paulo Santos",
    processes: 16,
    photos: 124,
    documents: 12,
  },
  {
    id: "5",
    name: "Instalações Elétricas",
    status: "in_progress",
    progress: 85,
    startDate: "2024-05-01",
    endDate: null,
    responsible: "Eng. Ana Costa",
    processes: 14,
    photos: 78,
    documents: 9,
  },
  {
    id: "6",
    name: "Revestimentos",
    status: "in_progress",
    progress: 60,
    startDate: "2024-08-01",
    endDate: null,
    responsible: "Mestre Pedro Almeida",
    processes: 8,
    photos: 45,
    documents: 4,
  },
  {
    id: "7",
    name: "Acabamentos",
    status: "pending",
    progress: 15,
    startDate: "2025-01-15",
    endDate: null,
    responsible: "A definir",
    processes: 2,
    photos: 12,
    documents: 1,
  },
  {
    id: "8",
    name: "Paisagismo e Áreas Comuns",
    status: "pending",
    progress: 0,
    startDate: null,
    endDate: null,
    responsible: "A definir",
    processes: 0,
    photos: 0,
    documents: 0,
  },
];

type PhaseStatus = "all" | "completed" | "in_progress" | "pending";

export default function BuilderPhasesScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selectedStatus, setSelectedStatus] = useState<PhaseStatus>("all");

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const filteredPhases = CONSTRUCTION_PHASES.filter((phase) => {
    if (selectedStatus === "all") return true;
    return phase.status === selectedStatus;
  });

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluída";
      case "in_progress":
        return "Em Andamento";
      case "pending":
        return "Pendente";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return colors.success;
      case "in_progress":
        return colors.primary;
      case "pending":
        return colors.muted;
      default:
        return colors.muted;
    }
  };

  const statusFilters: { key: PhaseStatus; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: CONSTRUCTION_PHASES.length },
    {
      key: "completed",
      label: "Concluídas",
      count: CONSTRUCTION_PHASES.filter((p) => p.status === "completed").length,
    },
    {
      key: "in_progress",
      label: "Em Andamento",
      count: CONSTRUCTION_PHASES.filter((p) => p.status === "in_progress").length,
    },
    {
      key: "pending",
      label: "Pendentes",
      count: CONSTRUCTION_PHASES.filter((p) => p.status === "pending").length,
    },
  ];

  // Calculate overall progress
  const overallProgress = Math.round(
    CONSTRUCTION_PHASES.reduce((sum, phase) => sum + phase.progress, 0) /
      CONSTRUCTION_PHASES.length
  );

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Etapas de Obra
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Edifício Grand Palais
          </Text>
        </View>

        {/* Overall Progress Card */}
        <View style={[styles.overallCard, { backgroundColor: colors.surface }]}>
          <View style={styles.overallHeader}>
            <Text style={[styles.overallTitle, { color: colors.foreground }]}>
              Progresso Geral
            </Text>
            <Text style={[styles.overallPercent, { color: colors.primary }]}>
              {overallProgress}%
            </Text>
          </View>
          <View style={[styles.overallProgressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.overallProgressFill,
                { width: `${overallProgress}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
          <View style={styles.overallStats}>
            <View style={styles.overallStat}>
              <Text style={[styles.overallStatValue, { color: colors.success }]}>
                {CONSTRUCTION_PHASES.filter((p) => p.status === "completed").length}
              </Text>
              <Text style={[styles.overallStatLabel, { color: colors.muted }]}>
                Concluídas
              </Text>
            </View>
            <View style={styles.overallStat}>
              <Text style={[styles.overallStatValue, { color: colors.primary }]}>
                {CONSTRUCTION_PHASES.filter((p) => p.status === "in_progress").length}
              </Text>
              <Text style={[styles.overallStatLabel, { color: colors.muted }]}>
                Em Andamento
              </Text>
            </View>
            <View style={styles.overallStat}>
              <Text style={[styles.overallStatValue, { color: colors.muted }]}>
                {CONSTRUCTION_PHASES.filter((p) => p.status === "pending").length}
              </Text>
              <Text style={[styles.overallStatLabel, { color: colors.muted }]}>
                Pendentes
              </Text>
            </View>
          </View>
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
                {filter.label} ({filter.count})
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Phases Timeline */}
        <View style={styles.phasesList}>
          {filteredPhases.map((phase, index) => (
            <Pressable
              key={phase.id}
              onPress={() => {
                handleHaptic();
                router.push(`/builder/phase/${phase.id}` as any);
              }}
              style={({ pressed }) => [
                styles.phaseCard,
                { backgroundColor: colors.surface },
                pressed && { opacity: 0.8 },
              ]}
            >
              {/* Timeline Indicator */}
              <View style={styles.timelineContainer}>
                <View
                  style={[
                    styles.timelineDot,
                    { backgroundColor: getStatusColor(phase.status) },
                  ]}
                >
                  {phase.status === "completed" && (
                    <IconSymbol name="checkmark" size={12} color="#FFFFFF" />
                  )}
                </View>
                {index < filteredPhases.length - 1 && (
                  <View
                    style={[
                      styles.timelineLine,
                      {
                        backgroundColor:
                          phase.status === "completed" ? colors.success : colors.border,
                      },
                    ]}
                  />
                )}
              </View>

              {/* Phase Content */}
              <View style={styles.phaseContent}>
                <View style={styles.phaseHeader}>
                  <View style={styles.phaseInfo}>
                    <Text style={[styles.phaseName, { color: colors.foreground }]}>
                      {phase.name}
                    </Text>
                    <Text style={[styles.phaseResponsible, { color: colors.muted }]}>
                      {phase.responsible}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(phase.status) + "20" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(phase.status) },
                      ]}
                    >
                      {getStatusLabel(phase.status)}
                    </Text>
                  </View>
                </View>

                {/* Progress Bar */}
                {phase.status !== "pending" && (
                  <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                      <Text style={[styles.progressLabel, { color: colors.muted }]}>
                        Progresso
                      </Text>
                      <Text style={[styles.progressValue, { color: colors.foreground }]}>
                        {phase.progress}%
                      </Text>
                    </View>
                    <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${phase.progress}%`,
                            backgroundColor: getStatusColor(phase.status),
                          },
                        ]}
                      />
                    </View>
                  </View>
                )}

                {/* Phase Stats */}
                <View style={styles.phaseStats}>
                  <View style={styles.phaseStat}>
                    <IconSymbol name="list.bullet" size={14} color={colors.muted} />
                    <Text style={[styles.phaseStatText, { color: colors.muted }]}>
                      {phase.processes} processos
                    </Text>
                  </View>
                  <View style={styles.phaseStat}>
                    <IconSymbol name="camera.fill" size={14} color={colors.muted} />
                    <Text style={[styles.phaseStatText, { color: colors.muted }]}>
                      {phase.photos} fotos
                    </Text>
                  </View>
                  <View style={styles.phaseStat}>
                    <IconSymbol name="doc.fill" size={14} color={colors.muted} />
                    <Text style={[styles.phaseStatText, { color: colors.muted }]}>
                      {phase.documents} docs
                    </Text>
                  </View>
                </View>

                {/* Dates */}
                {phase.startDate && (
                  <View style={styles.phaseDates}>
                    <Text style={[styles.phaseDateText, { color: colors.muted }]}>
                      Início: {new Date(phase.startDate).toLocaleDateString("pt-BR")}
                    </Text>
                    {phase.endDate && (
                      <Text style={[styles.phaseDateText, { color: colors.muted }]}>
                        {" "}• Fim: {new Date(phase.endDate).toLocaleDateString("pt-BR")}
                      </Text>
                    )}
                  </View>
                )}
              </View>
            </Pressable>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB - New Phase Record */}
      <Pressable
        onPress={() => {
          handleHaptic();
          router.push("/builder/new-phase" as any);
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
  overallCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  overallHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  overallTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  overallPercent: {
    fontSize: 24,
    fontWeight: "700",
  },
  overallProgressBar: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 16,
  },
  overallProgressFill: {
    height: "100%",
    borderRadius: 5,
  },
  overallStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  overallStat: {
    alignItems: "center",
  },
  overallStatValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  overallStatLabel: {
    fontSize: 12,
    marginTop: 2,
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
  phasesList: {
    gap: 0,
  },
  phaseCard: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  timelineContainer: {
    alignItems: "center",
    marginRight: 14,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 8,
    minHeight: 40,
  },
  phaseContent: {
    flex: 1,
  },
  phaseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  phaseInfo: {
    flex: 1,
    marginRight: 12,
  },
  phaseName: {
    fontSize: 16,
    fontWeight: "600",
  },
  phaseResponsible: {
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  progressSection: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
  },
  progressValue: {
    fontSize: 12,
    fontWeight: "600",
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  phaseStats: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 8,
  },
  phaseStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  phaseStatText: {
    fontSize: 12,
  },
  phaseDates: {
    flexDirection: "row",
  },
  phaseDateText: {
    fontSize: 11,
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
