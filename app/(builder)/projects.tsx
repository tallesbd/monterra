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
import { useUserProfile, DEMO_PROFILES } from "@/lib/user-profile-context";

type ProjectStatus = "all" | "planning" | "in_progress" | "finishing" | "delivered";

export default function BuilderProjectsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile } = useUserProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<ProjectStatus>("all");

  const builderData = profile?.builderData || DEMO_PROFILES.builder.builderData;
  const projects = builderData?.projects || [];

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === "all" || project.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "planning":
        return "Planejamento";
      case "in_progress":
        return "Em Execução";
      case "finishing":
        return "Acabamentos";
      case "delivered":
        return "Entregue";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planning":
        return colors.muted;
      case "in_progress":
        return colors.primary;
      case "finishing":
        return colors.warning;
      case "delivered":
        return colors.success;
      default:
        return colors.muted;
    }
  };

  const statusFilters: { key: ProjectStatus; label: string }[] = [
    { key: "all", label: "Todas" },
    { key: "in_progress", label: "Em Execução" },
    { key: "finishing", label: "Acabamentos" },
    { key: "planning", label: "Planejamento" },
    { key: "delivered", label: "Entregues" },
  ];

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Obras
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {projects.length} empreendimentos
          </Text>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Buscar obra..."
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

        {/* Projects List */}
        <View style={styles.projectsList}>
          {filteredProjects.map((project) => {
            const progress = Math.round(
              (project.completedUnits / project.totalUnits) * 100
            );
            const daysToDelivery = Math.ceil(
              (new Date(project.expectedDelivery).getTime() - new Date().getTime()) /
                (1000 * 60 * 60 * 24)
            );

            return (
              <Pressable
                key={project.id}
                onPress={() => {
                  handleHaptic();
                  router.push(`/builder/project/${project.id}` as any);
                }}
                style={({ pressed }) => [
                  styles.projectCard,
                  { backgroundColor: colors.surface },
                  pressed && { opacity: 0.8 },
                ]}
              >
                {/* Project Header */}
                <View style={styles.projectHeader}>
                  <View style={styles.projectInfo}>
                    <Text style={[styles.projectName, { color: colors.foreground }]}>
                      {project.name}
                    </Text>
                    <Text style={[styles.projectAddress, { color: colors.muted }]}>
                      {project.address}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(project.status) + "20" },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: getStatusColor(project.status) },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(project.status) },
                      ]}
                    >
                      {getStatusLabel(project.status)}
                    </Text>
                  </View>
                </View>

                {/* Current Phase */}
                <View style={[styles.phaseContainer, { backgroundColor: colors.background }]}>
                  <IconSymbol name="flag.fill" size={14} color={colors.primary} />
                  <Text style={[styles.phaseText, { color: colors.foreground }]}>
                    {project.currentPhase}
                  </Text>
                </View>

                {/* Progress */}
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={[styles.progressLabel, { color: colors.muted }]}>
                      Progresso das Unidades
                    </Text>
                    <Text style={[styles.progressValue, { color: colors.foreground }]}>
                      {project.completedUnits}/{project.totalUnits}
                    </Text>
                  </View>
                  <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${progress}%`,
                          backgroundColor: getStatusColor(project.status),
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressPercent, { color: colors.primary }]}>
                    {progress}% concluído
                  </Text>
                </View>

                {/* Footer Stats */}
                <View style={styles.projectFooter}>
                  <View style={styles.footerStat}>
                    <IconSymbol name="calendar" size={14} color={colors.muted} />
                    <Text style={[styles.footerStatText, { color: colors.muted }]}>
                      Início: {new Date(project.startDate).toLocaleDateString("pt-BR")}
                    </Text>
                  </View>
                  <View style={styles.footerStat}>
                    <IconSymbol
                      name="clock.fill"
                      size={14}
                      color={daysToDelivery < 90 ? colors.warning : colors.muted}
                    />
                    <Text
                      style={[
                        styles.footerStatText,
                        { color: daysToDelivery < 90 ? colors.warning : colors.muted },
                      ]}
                    >
                      {daysToDelivery > 0 ? `${daysToDelivery} dias p/ entrega` : "Entregue"}
                    </Text>
                  </View>
                </View>

                {/* Quick Actions */}
                <View style={styles.quickActions}>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      handleHaptic();
                      router.push(`/builder/project/${project.id}/phases` as any);
                    }}
                    style={[styles.quickAction, { backgroundColor: colors.primary + "15" }]}
                  >
                    <IconSymbol name="list.bullet" size={16} color={colors.primary} />
                    <Text style={[styles.quickActionText, { color: colors.primary }]}>
                      Etapas
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      handleHaptic();
                      router.push(`/builder/project/${project.id}/warranties` as any);
                    }}
                    style={[styles.quickAction, { backgroundColor: "#9333EA15" }]}
                  >
                    <IconSymbol name="checkmark.shield.fill" size={16} color="#9333EA" />
                    <Text style={[styles.quickActionText, { color: "#9333EA" }]}>
                      Garantias
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      handleHaptic();
                      router.push(`/builder/project/${project.id}/invoices` as any);
                    }}
                    style={[styles.quickAction, { backgroundColor: colors.success + "15" }]}
                  >
                    <IconSymbol name="doc.text.fill" size={16} color={colors.success} />
                    <Text style={[styles.quickActionText, { color: colors.success }]}>
                      NFs
                    </Text>
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>

        {filteredProjects.length === 0 && (
          <View style={styles.emptyState}>
            <IconSymbol name="building.2.fill" size={48} color={colors.muted} />
            <Text style={[styles.emptyStateText, { color: colors.muted }]}>
              Nenhuma obra encontrada
            </Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB - New Project */}
      <Pressable
        onPress={() => {
          handleHaptic();
          router.push("/builder/new-project" as any);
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
  projectsList: {
    gap: 16,
  },
  projectCard: {
    padding: 16,
    borderRadius: 16,
  },
  projectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  projectInfo: {
    flex: 1,
    marginRight: 12,
  },
  projectName: {
    fontSize: 18,
    fontWeight: "600",
  },
  projectAddress: {
    fontSize: 13,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  phaseContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
    marginBottom: 16,
  },
  phaseText: {
    fontSize: 13,
    fontWeight: "500",
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
  },
  progressValue: {
    fontSize: 13,
    fontWeight: "600",
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
    textAlign: "right",
  },
  projectFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    marginBottom: 12,
  },
  footerStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footerStatText: {
    fontSize: 12,
  },
  quickActions: {
    flexDirection: "row",
    gap: 8,
  },
  quickAction: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  quickActionText: {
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
