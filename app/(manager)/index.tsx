import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Platform,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useUserProfile } from "@/lib/user-profile-context";

const { width } = Dimensions.get("window");
const isWeb = Platform.OS === "web";
const isLargeScreen = width > 768;

// Dados de demonstração consolidados
const CONSOLIDATED_DATA = {
  totalProperties: 3,
  totalUnits: 144,
  totalTickets: 47,
  openTickets: 12,
  inProgressTickets: 8,
  resolvedTickets: 27,
  totalMaintenances: 156,
  pendingMaintenances: 23,
  overdueMaintenances: 5,
  totalPathologies: 18,
  criticalPathologies: 3,
  checklistsCompleted: 89,
  checklistsPending: 12,
  avgResolutionDays: 3.2,
  satisfactionRate: 4.6,
};

const PROPERTIES_SUMMARY = [
  {
    id: "prop-001",
    name: "Edifício Grand Palais",
    units: 48,
    openTickets: 5,
    pendingMaintenances: 8,
    criticalPathologies: 1,
    status: "attention",
  },
  {
    id: "prop-002",
    name: "Residencial Mont Blanc",
    units: 32,
    openTickets: 3,
    pendingMaintenances: 7,
    criticalPathologies: 0,
    status: "good",
  },
  {
    id: "prop-003",
    name: "Torre Lumière",
    units: 64,
    openTickets: 4,
    pendingMaintenances: 8,
    criticalPathologies: 2,
    status: "critical",
  },
];

const RECENT_ALERTS = [
  {
    id: "1",
    type: "pathology",
    severity: "critical",
    title: "Infiltração detectada",
    property: "Torre Lumière",
    unit: "Apt 1205",
    time: "Há 2 horas",
  },
  {
    id: "2",
    type: "maintenance",
    severity: "warning",
    title: "Manutenção atrasada",
    property: "Edifício Grand Palais",
    description: "Revisão de elevadores",
    time: "Há 1 dia",
  },
  {
    id: "3",
    type: "ticket",
    severity: "info",
    title: "Novo ticket urgente",
    property: "Residencial Mont Blanc",
    unit: "Apt 802",
    time: "Há 3 horas",
  },
];

export default function ManagerDashboardScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile } = useUserProfile();
  const [selectedPeriod, setSelectedPeriod] = useState<"7d" | "30d" | "90d">("30d");

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return colors.error;
      case "attention":
        return colors.warning;
      case "good":
        return colors.success;
      default:
        return colors.muted;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return "exclamationmark.octagon.fill";
      case "warning":
        return "exclamationmark.triangle.fill";
      default:
        return "info.circle.fill";
    }
  };

  return (
    <ScreenContainer>
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={isLargeScreen && isWeb ? styles.webContainer : undefined}
      >
        {/* Header */}
        <View style={[styles.header, isLargeScreen && isWeb && styles.webHeader]}>
          <View>
            <Text style={[styles.greeting, { color: colors.muted }]}>
              Olá, {profile?.name?.split(" ")[0] || "Síndico"}
            </Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Painel de Gestão
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/notifications");
              }}
              style={({ pressed }) => [
                styles.iconButton,
                { backgroundColor: colors.surface },
                pressed && { opacity: 0.7 },
              ]}
            >
              <IconSymbol name="bell.badge.fill" size={22} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Period Selector */}
        <View style={[styles.periodSelector, isLargeScreen && isWeb && styles.webPeriodSelector]}>
          {(["7d", "30d", "90d"] as const).map((period) => (
            <Pressable
              key={period}
              onPress={() => {
                handleHaptic();
                setSelectedPeriod(period);
              }}
              style={[
                styles.periodButton,
                { borderColor: colors.border },
                selectedPeriod === period && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.periodText,
                  { color: selectedPeriod === period ? "#FFFFFF" : colors.foreground },
                ]}
              >
                {period === "7d" ? "7 dias" : period === "30d" ? "30 dias" : "90 dias"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Main Stats Grid */}
        <View style={[styles.statsGrid, isLargeScreen && isWeb && styles.webStatsGrid]}>
          {/* Total Properties */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.primary + "15" }]}>
              <IconSymbol name="building.2.fill" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {CONSOLIDATED_DATA.totalProperties}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Empreendimentos</Text>
            <Text style={[styles.statSubtext, { color: colors.muted }]}>
              {CONSOLIDATED_DATA.totalUnits} unidades
            </Text>
          </View>

          {/* Tickets */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.warning + "15" }]}>
              <IconSymbol name="wrench.and.screwdriver.fill" size={24} color={colors.warning} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {CONSOLIDATED_DATA.openTickets}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Tickets Abertos</Text>
            <Text style={[styles.statSubtext, { color: colors.success }]}>
              +{CONSOLIDATED_DATA.inProgressTickets} em andamento
            </Text>
          </View>

          {/* Maintenances */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.error + "15" }]}>
              <IconSymbol name="calendar" size={24} color={colors.error} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {CONSOLIDATED_DATA.overdueMaintenances}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Manutenções Atrasadas</Text>
            <Text style={[styles.statSubtext, { color: colors.warning }]}>
              {CONSOLIDATED_DATA.pendingMaintenances} pendentes
            </Text>
          </View>

          {/* Pathologies */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.error + "15" }]}>
              <IconSymbol name="exclamationmark.triangle.fill" size={24} color={colors.error} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {CONSOLIDATED_DATA.criticalPathologies}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Patologias Críticas</Text>
            <Text style={[styles.statSubtext, { color: colors.muted }]}>
              {CONSOLIDATED_DATA.totalPathologies} total
            </Text>
          </View>
        </View>

        {/* KPIs Row */}
        <View style={[styles.kpiRow, isLargeScreen && isWeb && styles.webKpiRow]}>
          <View style={[styles.kpiCard, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}>
            <Text style={[styles.kpiValue, { color: colors.primary }]}>
              {CONSOLIDATED_DATA.avgResolutionDays}
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.foreground }]}>Dias p/ Resolução</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: colors.success + "10", borderColor: colors.success + "30" }]}>
            <Text style={[styles.kpiValue, { color: colors.success }]}>
              {CONSOLIDATED_DATA.satisfactionRate}
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.foreground }]}>Satisfação</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: colors.warning + "10", borderColor: colors.warning + "30" }]}>
            <Text style={[styles.kpiValue, { color: colors.warning }]}>
              {Math.round((CONSOLIDATED_DATA.checklistsCompleted / (CONSOLIDATED_DATA.checklistsCompleted + CONSOLIDATED_DATA.checklistsPending)) * 100)}%
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.foreground }]}>Checklists</Text>
          </View>
        </View>

        {/* Properties Summary */}
        <View style={[styles.section, isLargeScreen && isWeb && styles.webSection]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Resumo por Empreendimento
            </Text>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/(manager)/properties");
              }}
            >
              <Text style={[styles.seeAll, { color: colors.primary }]}>Ver todos</Text>
            </Pressable>
          </View>

          {PROPERTIES_SUMMARY.map((property) => (
            <Pressable
              key={property.id}
              onPress={() => {
                handleHaptic();
                router.push(`/manager/property/${property.id}` as any);
              }}
              style={({ pressed }) => [
                styles.propertyCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && { opacity: 0.9 },
              ]}
            >
              <View style={styles.propertyHeader}>
                <View style={styles.propertyInfo}>
                  <Text style={[styles.propertyName, { color: colors.foreground }]}>
                    {property.name}
                  </Text>
                  <Text style={[styles.propertyUnits, { color: colors.muted }]}>
                    {property.units} unidades
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusIndicator,
                    { backgroundColor: getStatusColor(property.status) },
                  ]}
                />
              </View>

              <View style={styles.propertyStats}>
                <View style={styles.propertyStat}>
                  <IconSymbol name="wrench.and.screwdriver.fill" size={16} color={colors.warning} />
                  <Text style={[styles.propertyStatValue, { color: colors.foreground }]}>
                    {property.openTickets}
                  </Text>
                  <Text style={[styles.propertyStatLabel, { color: colors.muted }]}>tickets</Text>
                </View>
                <View style={styles.propertyStat}>
                  <IconSymbol name="calendar" size={16} color={colors.primary} />
                  <Text style={[styles.propertyStatValue, { color: colors.foreground }]}>
                    {property.pendingMaintenances}
                  </Text>
                  <Text style={[styles.propertyStatLabel, { color: colors.muted }]}>manutenções</Text>
                </View>
                <View style={styles.propertyStat}>
                  <IconSymbol name="exclamationmark.triangle.fill" size={16} color={colors.error} />
                  <Text style={[styles.propertyStatValue, { color: colors.foreground }]}>
                    {property.criticalPathologies}
                  </Text>
                  <Text style={[styles.propertyStatLabel, { color: colors.muted }]}>críticas</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Recent Alerts */}
        <View style={[styles.section, isLargeScreen && isWeb && styles.webSection]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Alertas Recentes
            </Text>
          </View>

          {RECENT_ALERTS.map((alert) => (
            <Pressable
              key={alert.id}
              onPress={() => handleHaptic()}
              style={({ pressed }) => [
                styles.alertCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && { opacity: 0.9 },
              ]}
            >
              <View
                style={[
                  styles.alertIcon,
                  {
                    backgroundColor:
                      alert.severity === "critical"
                        ? colors.error + "15"
                        : alert.severity === "warning"
                        ? colors.warning + "15"
                        : colors.primary + "15",
                  },
                ]}
              >
                <IconSymbol
                  name={getSeverityIcon(alert.severity) as any}
                  size={20}
                  color={
                    alert.severity === "critical"
                      ? colors.error
                      : alert.severity === "warning"
                      ? colors.warning
                      : colors.primary
                  }
                />
              </View>
              <View style={styles.alertContent}>
                <Text style={[styles.alertTitle, { color: colors.foreground }]}>
                  {alert.title}
                </Text>
                <Text style={[styles.alertProperty, { color: colors.muted }]}>
                  {alert.property} {alert.unit ? `• ${alert.unit}` : ""}
                </Text>
              </View>
              <Text style={[styles.alertTime, { color: colors.muted }]}>{alert.time}</Text>
            </Pressable>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={[styles.section, isLargeScreen && isWeb && styles.webSection]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 12 }]}>
            Ações Rápidas
          </Text>
          <View style={styles.actionsGrid}>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/manager/reports" as any);
              }}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: colors.primary },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="doc.text.fill" size={24} color="#FFFFFF" />
              <Text style={styles.actionText}>Relatórios</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/manager/analytics" as any);
              }}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: colors.success },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="chart.bar.fill" size={24} color="#FFFFFF" />
              <Text style={styles.actionText}>Analytics</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/settings/whatsapp");
              }}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: "#25D366" },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="message.fill" size={24} color="#FFFFFF" />
              <Text style={styles.actionText}>WhatsApp</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                handleHaptic();
                router.push("/settings/certificates");
              }}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: colors.warning },
                pressed && { opacity: 0.9 },
              ]}
            >
              <IconSymbol name="lock.shield.fill" size={24} color="#FFFFFF" />
              <Text style={styles.actionText}>Certificados</Text>
            </Pressable>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webContainer: {
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  webHeader: {
    paddingHorizontal: 24,
  },
  greeting: {
    fontSize: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  periodSelector: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 8,
  },
  webPeriodSelector: {
    paddingHorizontal: 24,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  periodText: {
    fontSize: 13,
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 16,
  },
  webStatsGrid: {
    paddingHorizontal: 20,
    gap: 16,
  },
  statCard: {
    width: (width - 40) / 2,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 13,
    marginTop: 4,
  },
  statSubtext: {
    fontSize: 11,
    marginTop: 2,
  },
  kpiRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 24,
  },
  webKpiRow: {
    paddingHorizontal: 24,
    gap: 16,
  },
  kpiCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  kpiLabel: {
    fontSize: 11,
    marginTop: 4,
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  webSection: {
    paddingHorizontal: 24,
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
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "500",
  },
  propertyCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  propertyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  propertyInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: 16,
    fontWeight: "600",
  },
  propertyUnits: {
    fontSize: 13,
    marginTop: 2,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  propertyStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  propertyStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  propertyStatValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  propertyStatLabel: {
    fontSize: 12,
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  alertProperty: {
    fontSize: 12,
    marginTop: 2,
  },
  alertTime: {
    fontSize: 11,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  actionButton: {
    width: (width - 48) / 2,
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: "center",
    gap: 8,
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
