import { View, Text, ScrollView, Pressable, StyleSheet, RefreshControl } from "react-native";
import { useState, useCallback } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface StatCard {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: any;
}

interface PendingManager {
  id: string;
  name: string;
  email: string;
  company: string;
  requestedAt: string;
}

export default function MasterDashboard() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);

  // Dados simulados - TODO: Buscar via tRPC
  const stats: StatCard[] = [
    { title: "Usuários Ativos", value: 156, change: "+12%", changeType: "positive", icon: "person.2.fill" },
    { title: "Construtoras", value: 23, change: "+3", changeType: "positive", icon: "building.2.fill" },
    { title: "Tickets Abertos", value: 89, change: "-5%", changeType: "positive", icon: "doc.text.fill" },
    { title: "Receita Mensal", value: "R$ 12.450", change: "+18%", changeType: "positive", icon: "chart.line.uptrend.xyaxis" },
  ];

  const pendingManagers: PendingManager[] = [
    { id: "1", name: "João Silva", email: "joao@construtoraabc.com", company: "Construtora ABC", requestedAt: "2h atrás" },
    { id: "2", name: "Maria Santos", email: "maria@edificar.com", company: "Edificar Ltda", requestedAt: "5h atrás" },
    { id: "3", name: "Carlos Oliveira", email: "carlos@premium.com", company: "Premium Engenharia", requestedAt: "1d atrás" },
  ];

  const recentActivities = [
    { action: "Novo usuário cadastrado", user: "Ana Costa", time: "10 min atrás", type: "user" },
    { action: "Ticket #1234 resolvido", user: "Pedro Lima", time: "25 min atrás", type: "ticket" },
    { action: "Importação concluída", user: "Sistema", time: "1h atrás", type: "import" },
    { action: "Plano atualizado para Professional", user: "Construtora XYZ", time: "2h atrás", type: "subscription" },
    { action: "Novo gestor aprovado", user: "Admin", time: "3h atrás", type: "approval" },
  ];

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const handleApprove = (id: string) => {
    // TODO: Aprovar via tRPC
    console.log("Aprovar:", id);
  };

  const handleReject = (id: string) => {
    // TODO: Rejeitar via tRPC
    console.log("Rejeitar:", id);
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Dashboard Master
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Visão geral do sistema Manual Deluxe
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <View
              key={index}
              style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.statHeader}>
                <IconSymbol name={stat.icon} size={24} color={colors.primary} />
                {stat.change && (
                  <View style={[
                    styles.changeBadge,
                    { backgroundColor: stat.changeType === "positive" ? colors.success + "20" : colors.error + "20" }
                  ]}>
                    <Text style={[
                      styles.changeText,
                      { color: stat.changeType === "positive" ? colors.success : colors.error }
                    ]}>
                      {stat.change}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {stat.value}
              </Text>
              <Text style={[styles.statTitle, { color: colors.muted }]}>
                {stat.title}
              </Text>
            </View>
          ))}
        </View>

        {/* Pending Managers */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Gestores Pendentes de Aprovação
            </Text>
            <View style={[styles.badge, { backgroundColor: colors.warning + "20" }]}>
              <Text style={[styles.badgeText, { color: colors.warning }]}>
                {pendingManagers.length}
              </Text>
            </View>
          </View>

          {pendingManagers.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Nenhuma solicitação pendente
            </Text>
          ) : (
            pendingManagers.map((manager) => (
              <View key={manager.id} style={[styles.managerCard, { borderColor: colors.border }]}>
                <View style={styles.managerInfo}>
                  <Text style={[styles.managerName, { color: colors.foreground }]}>
                    {manager.name}
                  </Text>
                  <Text style={[styles.managerCompany, { color: colors.primary }]}>
                    {manager.company}
                  </Text>
                  <Text style={[styles.managerEmail, { color: colors.muted }]}>
                    {manager.email}
                  </Text>
                  <Text style={[styles.managerTime, { color: colors.muted }]}>
                    Solicitado {manager.requestedAt}
                  </Text>
                </View>
                <View style={styles.managerActions}>
                  <Pressable
                    onPress={() => handleApprove(manager.id)}
                    style={({ pressed }) => [
                      styles.actionButton,
                      { backgroundColor: colors.success },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <IconSymbol name="checkmark" size={20} color="#fff" />
                  </Pressable>
                  <Pressable
                    onPress={() => handleReject(manager.id)}
                    style={({ pressed }) => [
                      styles.actionButton,
                      { backgroundColor: colors.error },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <IconSymbol name="xmark" size={20} color="#fff" />
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Recent Activity */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Atividade Recente
          </Text>

          {recentActivities.map((activity, index) => (
            <View key={index} style={[styles.activityItem, { borderColor: colors.border }]}>
              <View style={[styles.activityDot, { backgroundColor: colors.primary }]} />
              <View style={styles.activityContent}>
                <Text style={[styles.activityAction, { color: colors.foreground }]}>
                  {activity.action}
                </Text>
                <Text style={[styles.activityMeta, { color: colors.muted }]}>
                  {activity.user} • {activity.time}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Pressable
            style={({ pressed }) => [
              styles.quickActionButton,
              { backgroundColor: colors.primary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <IconSymbol name="doc.badge.plus" size={24} color="#fff" />
            <Text style={styles.quickActionText}>Exportar Relatório</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.quickActionButton,
              { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
              pressed && { opacity: 0.8 },
            ]}
          >
            <IconSymbol name="gear" size={24} color={colors.primary} />
            <Text style={[styles.quickActionText, { color: colors.primary }]}>Configurações</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  changeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  changeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "700",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 20,
  },
  managerCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  managerInfo: {
    flex: 1,
  },
  managerName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  managerCompany: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  managerEmail: {
    fontSize: 13,
    marginBottom: 2,
  },
  managerTime: {
    fontSize: 12,
  },
  managerActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityAction: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 2,
  },
  activityMeta: {
    fontSize: 12,
  },
  quickActions: {
    flexDirection: "row",
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  quickActionText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
