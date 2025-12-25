import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Dimensions,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Tipos
type Period = "7d" | "30d" | "90d" | "1y";

interface TicketStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  avgResolutionDays: number;
}

interface MaintenanceStats {
  total: number;
  preventive: number;
  corrective: number;
  predictive: number;
  completed: number;
  overdue: number;
}

interface PathologyStats {
  total: number;
  low: number;
  moderate: number;
  severe: number;
  critical: number;
  resolved: number;
}

interface ChecklistStats {
  total: number;
  completed: number;
  inProgress: number;
  avgCompletionRate: number;
}

interface MonthlyData {
  month: number;
  count: number;
  resolved: number;
}

// Dados de demonstração
const DEMO_TICKET_STATS: TicketStats = {
  total: 47,
  open: 8,
  inProgress: 12,
  resolved: 27,
  avgResolutionDays: 3.2,
};

const DEMO_MAINTENANCE_STATS: MaintenanceStats = {
  total: 156,
  preventive: 89,
  corrective: 45,
  predictive: 22,
  completed: 134,
  overdue: 7,
};

const DEMO_PATHOLOGY_STATS: PathologyStats = {
  total: 23,
  low: 5,
  moderate: 9,
  severe: 6,
  critical: 3,
  resolved: 14,
};

const DEMO_CHECKLIST_STATS: ChecklistStats = {
  total: 78,
  completed: 65,
  inProgress: 13,
  avgCompletionRate: 83,
};

const DEMO_MONTHLY_DATA: MonthlyData[] = [
  { month: 1, count: 12, resolved: 10 },
  { month: 2, count: 8, resolved: 7 },
  { month: 3, count: 15, resolved: 12 },
  { month: 4, count: 10, resolved: 9 },
  { month: 5, count: 18, resolved: 15 },
  { month: 6, count: 14, resolved: 11 },
  { month: 7, count: 20, resolved: 16 },
  { month: 8, count: 16, resolved: 14 },
  { month: 9, count: 22, resolved: 18 },
  { month: 10, count: 19, resolved: 17 },
  { month: 11, count: 25, resolved: 20 },
  { month: 12, count: 21, resolved: 18 },
];

const MONTH_NAMES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export default function AnalyticsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>("30d");

  // Dados (em produção, viriam do servidor via tRPC)
  const ticketStats = DEMO_TICKET_STATS;
  const maintenanceStats = DEMO_MAINTENANCE_STATS;
  const pathologyStats = DEMO_PATHOLOGY_STATS;
  const checklistStats = DEMO_CHECKLIST_STATS;
  const monthlyData = DEMO_MONTHLY_DATA;

  // Calcular dados do gráfico de pizza de tickets
  const ticketPieData = useMemo(() => [
    { label: "Abertos", value: ticketStats.open, color: "#3B82F6" },
    { label: "Em Andamento", value: ticketStats.inProgress, color: "#F59E0B" },
    { label: "Resolvidos", value: ticketStats.resolved, color: "#22C55E" },
  ], [ticketStats]);

  // Calcular dados do gráfico de pizza de manutenções
  const maintenancePieData = useMemo(() => [
    { label: "Preventiva", value: maintenanceStats.preventive, color: "#22C55E" },
    { label: "Corretiva", value: maintenanceStats.corrective, color: "#F59E0B" },
    { label: "Preditiva", value: maintenanceStats.predictive, color: "#3B82F6" },
  ], [maintenanceStats]);

  // Calcular dados do gráfico de barras de patologias
  const pathologyBarData = useMemo(() => [
    { label: "Baixa", value: pathologyStats.low, color: "#22C55E" },
    { label: "Moderada", value: pathologyStats.moderate, color: "#F59E0B" },
    { label: "Severa", value: pathologyStats.severe, color: "#EF4444" },
    { label: "Crítica", value: pathologyStats.critical, color: "#7C3AED" },
  ], [pathologyStats]);

  const maxMonthlyCount = Math.max(...monthlyData.map(d => d.count));

  return (
    <ScreenContainer>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              { backgroundColor: colors.surface },
              pressed && { opacity: 0.7 },
            ]}
          >
            <IconSymbol name="chevron.left.forwardslash.chevron.right" size={20} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Dashboard Analytics
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Métricas e indicadores de desempenho
            </Text>
          </View>
        </View>

        {/* Seletor de Período */}
        <View style={[styles.periodSelector, { backgroundColor: colors.surface }]}>
          {(["7d", "30d", "90d", "1y"] as Period[]).map((period) => (
            <Pressable
              key={period}
              onPress={() => setSelectedPeriod(period)}
              style={[
                styles.periodButton,
                selectedPeriod === period && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.periodText,
                  { color: selectedPeriod === period ? "#FFFFFF" : colors.muted },
                ]}
              >
                {period === "7d" ? "7 dias" : period === "30d" ? "30 dias" : period === "90d" ? "90 dias" : "1 ano"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Cards de Resumo */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: "#3B82F620" }]}>
              <Text style={styles.summaryEmoji}>🎫</Text>
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {ticketStats.total}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Tickets
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: "#22C55E20" }]}>
              <Text style={styles.summaryEmoji}>🔧</Text>
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {maintenanceStats.total}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Manutenções
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: "#F59E0B20" }]}>
              <Text style={styles.summaryEmoji}>⚠️</Text>
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {pathologyStats.total}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Patologias
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: "#7C3AED20" }]}>
              <Text style={styles.summaryEmoji}>✅</Text>
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {checklistStats.avgCompletionRate}%
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Taxa Checklist
            </Text>
          </View>
        </View>

        {/* KPIs Destacados */}
        <View style={[styles.kpiSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Indicadores Chave
          </Text>
          
          <View style={styles.kpiGrid}>
            <View style={styles.kpiItem}>
              <Text style={[styles.kpiValue, { color: colors.primary }]}>
                {ticketStats.avgResolutionDays}
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.muted }]}>
                Dias médios{"\n"}resolução
              </Text>
            </View>
            
            <View style={[styles.kpiDivider, { backgroundColor: colors.border }]} />
            
            <View style={styles.kpiItem}>
              <Text style={[styles.kpiValue, { color: colors.success }]}>
                {Math.round((maintenanceStats.completed / maintenanceStats.total) * 100)}%
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.muted }]}>
                Manutenções{"\n"}concluídas
              </Text>
            </View>
            
            <View style={[styles.kpiDivider, { backgroundColor: colors.border }]} />
            
            <View style={styles.kpiItem}>
              <Text style={[styles.kpiValue, { color: colors.error }]}>
                {maintenanceStats.overdue}
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.muted }]}>
                Manutenções{"\n"}atrasadas
              </Text>
            </View>
          </View>
        </View>

        {/* Gráfico de Tickets por Status (Pizza) */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Tickets por Status
          </Text>
          
          <View style={styles.pieChartContainer}>
            <View style={styles.pieChart}>
              {ticketPieData.map((item, index) => {
                const total = ticketPieData.reduce((sum, d) => sum + d.value, 0);
                const percentage = (item.value / total) * 100;
                const previousPercentage = ticketPieData
                  .slice(0, index)
                  .reduce((sum, d) => sum + (d.value / total) * 100, 0);
                
                return (
                  <View
                    key={item.label}
                    style={[
                      styles.pieSlice,
                      {
                        backgroundColor: item.color,
                        transform: [
                          { rotate: `${previousPercentage * 3.6}deg` },
                        ],
                        width: `${percentage}%`,
                      },
                    ]}
                  />
                );
              })}
              <View style={[styles.pieCenter, { backgroundColor: colors.surface }]}>
                <Text style={[styles.pieCenterValue, { color: colors.foreground }]}>
                  {ticketStats.total}
                </Text>
                <Text style={[styles.pieCenterLabel, { color: colors.muted }]}>
                  Total
                </Text>
              </View>
            </View>
            
            <View style={styles.pieLegend}>
              {ticketPieData.map((item) => (
                <View key={item.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={[styles.legendLabel, { color: colors.muted }]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.legendValue, { color: colors.foreground }]}>
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Gráfico de Barras - Tickets por Mês */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Tickets por Mês
          </Text>
          
          <View style={styles.barChartContainer}>
            <View style={styles.barChart}>
              {monthlyData.map((item) => (
                <View key={item.month} style={styles.barGroup}>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        styles.barTotal,
                        {
                          height: `${(item.count / maxMonthlyCount) * 100}%`,
                          backgroundColor: colors.primary + "40",
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.bar,
                        styles.barResolved,
                        {
                          height: `${(item.resolved / maxMonthlyCount) * 100}%`,
                          backgroundColor: colors.success,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, { color: colors.muted }]}>
                    {MONTH_NAMES[item.month - 1]}
                  </Text>
                </View>
              ))}
            </View>
            
            <View style={styles.barLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.primary + "40" }]} />
                <Text style={[styles.legendLabel, { color: colors.muted }]}>Total</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
                <Text style={[styles.legendLabel, { color: colors.muted }]}>Resolvidos</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Gráfico de Manutenções por Tipo */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Manutenções por Tipo
          </Text>
          
          <View style={styles.horizontalBarContainer}>
            {maintenancePieData.map((item) => {
              const total = maintenancePieData.reduce((sum, d) => sum + d.value, 0);
              const percentage = (item.value / total) * 100;
              
              return (
                <View key={item.label} style={styles.horizontalBarItem}>
                  <View style={styles.horizontalBarHeader}>
                    <Text style={[styles.horizontalBarLabel, { color: colors.foreground }]}>
                      {item.label}
                    </Text>
                    <Text style={[styles.horizontalBarValue, { color: colors.muted }]}>
                      {item.value} ({percentage.toFixed(0)}%)
                    </Text>
                  </View>
                  <View style={[styles.horizontalBarTrack, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.horizontalBarFill,
                        {
                          width: `${percentage}%`,
                          backgroundColor: item.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Patologias por Severidade */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Patologias por Severidade
          </Text>
          
          <View style={styles.severityGrid}>
            {pathologyBarData.map((item) => (
              <View
                key={item.label}
                style={[styles.severityCard, { borderColor: item.color }]}
              >
                <Text style={[styles.severityValue, { color: item.color }]}>
                  {item.value}
                </Text>
                <Text style={[styles.severityLabel, { color: colors.muted }]}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
          
          <View style={styles.resolvedInfo}>
            <Text style={[styles.resolvedLabel, { color: colors.muted }]}>
              Resolvidas:
            </Text>
            <Text style={[styles.resolvedValue, { color: colors.success }]}>
              {pathologyStats.resolved} de {pathologyStats.total} ({Math.round((pathologyStats.resolved / pathologyStats.total) * 100)}%)
            </Text>
          </View>
        </View>

        {/* Checklists */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Execução de Checklists
          </Text>
          
          <View style={styles.checklistStats}>
            <View style={styles.progressRing}>
              <View style={[styles.progressRingTrack, { borderColor: colors.border }]}>
                <View
                  style={[
                    styles.progressRingFill,
                    {
                      borderColor: colors.success,
                      transform: [{ rotate: `${checklistStats.avgCompletionRate * 3.6}deg` }],
                    },
                  ]}
                />
              </View>
              <View style={styles.progressRingCenter}>
                <Text style={[styles.progressRingValue, { color: colors.foreground }]}>
                  {checklistStats.avgCompletionRate}%
                </Text>
                <Text style={[styles.progressRingLabel, { color: colors.muted }]}>
                  Concluídos
                </Text>
              </View>
            </View>
            
            <View style={styles.checklistDetails}>
              <View style={styles.checklistDetailItem}>
                <Text style={[styles.checklistDetailValue, { color: colors.foreground }]}>
                  {checklistStats.total}
                </Text>
                <Text style={[styles.checklistDetailLabel, { color: colors.muted }]}>
                  Total
                </Text>
              </View>
              <View style={styles.checklistDetailItem}>
                <Text style={[styles.checklistDetailValue, { color: colors.success }]}>
                  {checklistStats.completed}
                </Text>
                <Text style={[styles.checklistDetailLabel, { color: colors.muted }]}>
                  Concluídos
                </Text>
              </View>
              <View style={styles.checklistDetailItem}>
                <Text style={[styles.checklistDetailValue, { color: colors.warning }]}>
                  {checklistStats.inProgress}
                </Text>
                <Text style={[styles.checklistDetailLabel, { color: colors.muted }]}>
                  Em Andamento
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Espaço inferior */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  periodSelector: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  periodText: {
    fontSize: 13,
    fontWeight: "600",
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    width: (SCREEN_WIDTH - 44) / 2,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  summaryEmoji: {
    fontSize: 24,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  summaryLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  kpiSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  kpiGrid: {
    flexDirection: "row",
    alignItems: "center",
  },
  kpiItem: {
    flex: 1,
    alignItems: "center",
  },
  kpiValue: {
    fontSize: 32,
    fontWeight: "700",
  },
  kpiLabel: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
  },
  kpiDivider: {
    width: 1,
    height: 50,
    marginHorizontal: 8,
  },
  chartSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  pieChartContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  pieChart: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#E5E7EB",
  },
  pieSlice: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  pieCenter: {
    position: "absolute",
    top: 20,
    left: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  pieCenterValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  pieCenterLabel: {
    fontSize: 11,
  },
  pieLegend: {
    flex: 1,
    marginLeft: 24,
    gap: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendLabel: {
    flex: 1,
    fontSize: 13,
  },
  legendValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  barChartContainer: {
    marginTop: 8,
  },
  barChart: {
    flexDirection: "row",
    height: 150,
    alignItems: "flex-end",
    gap: 4,
  },
  barGroup: {
    flex: 1,
    alignItems: "center",
  },
  barWrapper: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  bar: {
    width: "70%",
    borderRadius: 4,
    position: "absolute",
    bottom: 0,
  },
  barTotal: {
    zIndex: 1,
  },
  barResolved: {
    zIndex: 2,
    width: "50%",
  },
  barLabel: {
    fontSize: 9,
    marginTop: 4,
  },
  barLegend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 16,
  },
  horizontalBarContainer: {
    gap: 16,
  },
  horizontalBarItem: {
    gap: 8,
  },
  horizontalBarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  horizontalBarLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  horizontalBarValue: {
    fontSize: 13,
  },
  horizontalBarTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  horizontalBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  severityGrid: {
    flexDirection: "row",
    gap: 12,
  },
  severityCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
  },
  severityValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  severityLabel: {
    fontSize: 11,
    marginTop: 4,
  },
  resolvedInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    gap: 8,
  },
  resolvedLabel: {
    fontSize: 14,
  },
  resolvedValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  checklistStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
  },
  progressRing: {
    width: 120,
    height: 120,
    position: "relative",
  },
  progressRingTrack: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 12,
    position: "absolute",
  },
  progressRingFill: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 12,
    borderRightColor: "transparent",
    borderBottomColor: "transparent",
    position: "absolute",
  },
  progressRingCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  progressRingValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  progressRingLabel: {
    fontSize: 11,
  },
  checklistDetails: {
    flex: 1,
    gap: 16,
  },
  checklistDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  checklistDetailValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  checklistDetailLabel: {
    fontSize: 13,
  },
});
