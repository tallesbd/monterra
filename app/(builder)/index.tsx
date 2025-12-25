import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useUserProfile, DEMO_PROFILES } from "@/lib/user-profile-context";

// Dados de demonstração do dashboard da construtora
const DASHBOARD_DATA = {
  summary: {
    totalProjects: 3,
    activeProjects: 2,
    totalUnits: 144,
    completedUnits: 60,
    pendingDocuments: 23,
    expiringWarranties: 8,
  },
  recentActivities: [
    {
      id: "1",
      type: "phase_completed",
      project: "Edifício Grand Palais",
      description: "Etapa 'Instalações Hidráulicas' concluída",
      timestamp: "2025-12-24T14:30:00",
      user: "João Silva",
    },
    {
      id: "2",
      type: "document_uploaded",
      project: "Residencial Mont Blanc",
      description: "NF #45678 - Porcelanato Portinari registrada",
      timestamp: "2025-12-24T11:15:00",
      user: "Maria Santos",
    },
    {
      id: "3",
      type: "warranty_registered",
      project: "Edifício Grand Palais",
      description: "Garantia ar-condicionado Daikin - Unidade 1205",
      timestamp: "2025-12-24T09:45:00",
      user: "Carlos Oliveira",
    },
    {
      id: "4",
      type: "photo_uploaded",
      project: "Residencial Mont Blanc",
      description: "12 fotos adicionadas - Instalação elétrica Bloco B",
      timestamp: "2025-12-23T16:20:00",
      user: "Pedro Almeida",
    },
  ],
  alerts: [
    {
      id: "1",
      type: "warning",
      title: "Garantias próximas do vencimento",
      description: "8 itens com garantia vencendo nos próximos 30 dias",
      action: "Ver itens",
    },
    {
      id: "2",
      type: "info",
      title: "Documentação pendente",
      description: "23 unidades aguardando registro de NFs",
      action: "Completar",
    },
    {
      id: "3",
      type: "success",
      title: "Manual pronto para geração",
      description: "Grand Palais - Torre Norte tem 95% da documentação",
      action: "Gerar manual",
    },
  ],
};

export default function BuilderDashboardScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile } = useUserProfile();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<"7d" | "30d" | "90d">("30d");

  const builderData = profile?.builderData || DEMO_PROFILES.builder.builderData;

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "phase_completed":
        return "checkmark.circle.fill";
      case "document_uploaded":
        return "doc.fill";
      case "warranty_registered":
        return "checkmark.shield.fill";
      case "photo_uploaded":
        return "camera.fill";
      default:
        return "circle.fill";
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "phase_completed":
        return colors.success;
      case "document_uploaded":
        return colors.primary;
      case "warranty_registered":
        return "#9333EA";
      case "photo_uploaded":
        return colors.warning;
      default:
        return colors.muted;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case "warning":
        return colors.warning;
      case "info":
        return colors.primary;
      case "success":
        return colors.success;
      default:
        return colors.muted;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return "Agora";
    if (diffHours < 24) return `${diffHours}h atrás`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Ontem";
    return `${diffDays} dias atrás`;
  };

  const completionRate = Math.round(
    (DASHBOARD_DATA.summary.completedUnits / DASHBOARD_DATA.summary.totalUnits) * 100
  );

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.muted }]}>
              Olá, {profile?.name?.split(" ")[0] || "Engenheiro"}
            </Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Painel da Construtora
            </Text>
            <Text style={[styles.companyName, { color: colors.primary }]}>
              {builderData?.companyName}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              handleHaptic();
              router.push("/notifications" as any);
            }}
            style={[styles.notificationButton, { backgroundColor: colors.surface }]}
          >
            <IconSymbol name="bell.fill" size={22} color={colors.foreground} />
            <View style={[styles.notificationBadge, { backgroundColor: colors.error }]}>
              <Text style={styles.notificationBadgeText}>5</Text>
            </View>
          </Pressable>
        </View>

        {/* Period Selector */}
        <View style={[styles.periodSelector, { backgroundColor: colors.surface }]}>
          {(["7d", "30d", "90d"] as const).map((period) => (
            <Pressable
              key={period}
              onPress={() => {
                handleHaptic();
                setSelectedPeriod(period);
              }}
              style={[
                styles.periodButton,
                selectedPeriod === period && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  { color: selectedPeriod === period ? "#FFFFFF" : colors.foreground },
                ]}
              >
                {period === "7d" ? "7 dias" : period === "30d" ? "30 dias" : "90 dias"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIconContainer, { backgroundColor: colors.primary + "20" }]}>
              <IconSymbol name="building.2.fill" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {DASHBOARD_DATA.summary.activeProjects}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Obras Ativas
            </Text>
            <Text style={[styles.summarySubtext, { color: colors.primary }]}>
              de {DASHBOARD_DATA.summary.totalProjects} total
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIconContainer, { backgroundColor: colors.success + "20" }]}>
              <IconSymbol name="house.fill" size={24} color={colors.success} />
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {DASHBOARD_DATA.summary.completedUnits}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Unidades Prontas
            </Text>
            <Text style={[styles.summarySubtext, { color: colors.success }]}>
              {completionRate}% concluído
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIconContainer, { backgroundColor: colors.warning + "20" }]}>
              <IconSymbol name="doc.fill" size={24} color={colors.warning} />
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {DASHBOARD_DATA.summary.pendingDocuments}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Docs Pendentes
            </Text>
            <Text style={[styles.summarySubtext, { color: colors.warning }]}>
              NFs a registrar
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIconContainer, { backgroundColor: colors.error + "20" }]}>
              <IconSymbol name="exclamationmark.triangle.fill" size={24} color={colors.error} />
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {DASHBOARD_DATA.summary.expiringWarranties}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Garantias
            </Text>
            <Text style={[styles.summarySubtext, { color: colors.error }]}>
              vencendo em 30d
            </Text>
          </View>
        </View>

        {/* Alerts Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Alertas e Pendências
          </Text>
          {DASHBOARD_DATA.alerts.map((alert) => (
            <Pressable
              key={alert.id}
              onPress={() => handleHaptic()}
              style={({ pressed }) => [
                styles.alertCard,
                { backgroundColor: colors.surface },
                pressed && { opacity: 0.8 },
              ]}
            >
              <View
                style={[
                  styles.alertIndicator,
                  { backgroundColor: getAlertColor(alert.type) },
                ]}
              />
              <View style={styles.alertContent}>
                <Text style={[styles.alertTitle, { color: colors.foreground }]}>
                  {alert.title}
                </Text>
                <Text style={[styles.alertDescription, { color: colors.muted }]}>
                  {alert.description}
                </Text>
              </View>
              <View style={[styles.alertAction, { backgroundColor: getAlertColor(alert.type) + "20" }]}>
                <Text style={[styles.alertActionText, { color: getAlertColor(alert.type) }]}>
                  {alert.action}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Ações Rápidas
          </Text>
          <View style={styles.actionsGrid}>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/builder/new-phase" as any);
              }}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: colors.primary },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="plus.circle.fill" size={28} color="#FFFFFF" />
              <Text style={styles.actionCardText}>Registrar Etapa</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/builder/new-warranty" as any);
              }}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: "#9333EA" },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="checkmark.shield.fill" size={28} color="#FFFFFF" />
              <Text style={styles.actionCardText}>Nova Garantia</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/builder/new-invoice" as any);
              }}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: colors.success },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="doc.text.fill" size={28} color="#FFFFFF" />
              <Text style={styles.actionCardText}>Registrar NF</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/builder/generate-manual" as any);
              }}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: colors.warning },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="book.fill" size={28} color="#FFFFFF" />
              <Text style={styles.actionCardText}>Gerar Manual</Text>
            </Pressable>
          </View>
        </View>

        {/* Recent Activities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Atividades Recentes
            </Text>
            <Pressable onPress={handleHaptic}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>
                Ver todas
              </Text>
            </Pressable>
          </View>
          {DASHBOARD_DATA.recentActivities.map((activity) => (
            <View
              key={activity.id}
              style={[styles.activityCard, { backgroundColor: colors.surface }]}
            >
              <View
                style={[
                  styles.activityIconContainer,
                  { backgroundColor: getActivityColor(activity.type) + "20" },
                ]}
              >
                <IconSymbol
                  name={getActivityIcon(activity.type) as any}
                  size={18}
                  color={getActivityColor(activity.type)}
                />
              </View>
              <View style={styles.activityContent}>
                <Text style={[styles.activityProject, { color: colors.primary }]}>
                  {activity.project}
                </Text>
                <Text style={[styles.activityDescription, { color: colors.foreground }]}>
                  {activity.description}
                </Text>
                <View style={styles.activityMeta}>
                  <Text style={[styles.activityUser, { color: colors.muted }]}>
                    {activity.user}
                  </Text>
                  <Text style={[styles.activityTime, { color: colors.muted }]}>
                    • {formatTimestamp(activity.timestamp)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Projects Overview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Obras em Andamento
            </Text>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/(builder)/projects" as any);
              }}
            >
              <Text style={[styles.seeAllText, { color: colors.primary }]}>
                Ver todas
              </Text>
            </Pressable>
          </View>
          {builderData?.projects
            .filter((p) => p.status !== "delivered")
            .slice(0, 2)
            .map((project) => {
              const progress = Math.round(
                (project.completedUnits / project.totalUnits) * 100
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
                  <View style={styles.projectHeader}>
                    <Text style={[styles.projectName, { color: colors.foreground }]}>
                      {project.name}
                    </Text>
                    <View
                      style={[
                        styles.projectStatusBadge,
                        {
                          backgroundColor:
                            project.status === "finishing"
                              ? colors.success + "20"
                              : colors.primary + "20",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.projectStatusText,
                          {
                            color:
                              project.status === "finishing"
                                ? colors.success
                                : colors.primary,
                          },
                        ]}
                      >
                        {project.status === "finishing"
                          ? "Acabamentos"
                          : project.status === "in_progress"
                          ? "Em Execução"
                          : "Planejamento"}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.projectPhase, { color: colors.muted }]}>
                    Fase atual: {project.currentPhase}
                  </Text>
                  <View style={styles.projectProgress}>
                    <View style={styles.progressInfo}>
                      <Text style={[styles.progressText, { color: colors.foreground }]}>
                        {project.completedUnits}/{project.totalUnits} unidades
                      </Text>
                      <Text style={[styles.progressPercent, { color: colors.primary }]}>
                        {progress}%
                      </Text>
                    </View>
                    <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${progress}%`, backgroundColor: colors.primary },
                        ]}
                      />
                    </View>
                  </View>
                  <Text style={[styles.projectDelivery, { color: colors.muted }]}>
                    Entrega prevista: {new Date(project.expectedDelivery).toLocaleDateString("pt-BR")}
                  </Text>
                </Pressable>
              );
            })}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingTop: 8,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginTop: 2,
  },
  companyName: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  periodSelector: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    width: "48%",
    flexGrow: 1,
    padding: 16,
    borderRadius: 16,
  },
  summaryIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  summaryLabel: {
    fontSize: 13,
    marginTop: 4,
  },
  summarySubtext: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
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
    fontWeight: "700",
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  alertIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  alertDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  alertAction: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  alertActionText: {
    fontSize: 12,
    fontWeight: "600",
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionCard: {
    width: "48%",
    flexGrow: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    gap: 8,
  },
  actionCardText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  activityCard: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  activityIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityProject: {
    fontSize: 12,
    fontWeight: "600",
  },
  activityDescription: {
    fontSize: 14,
    marginTop: 2,
  },
  activityMeta: {
    flexDirection: "row",
    marginTop: 4,
  },
  activityUser: {
    fontSize: 12,
  },
  activityTime: {
    fontSize: 12,
    marginLeft: 4,
  },
  projectCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  projectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  projectName: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  projectStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  projectStatusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  projectPhase: {
    fontSize: 13,
    marginBottom: 12,
  },
  projectProgress: {
    marginBottom: 8,
  },
  progressInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressText: {
    fontSize: 13,
  },
  progressPercent: {
    fontSize: 13,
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
  projectDelivery: {
    fontSize: 12,
    marginTop: 4,
  },
});
