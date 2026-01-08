import { View, Text, ScrollView, Pressable, StyleSheet, TextInput } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface AuditLog {
  id: string;
  action: string;
  category: string;
  user: string;
  userRole: string;
  details: string;
  ip: string;
  timestamp: string;
}

export default function AuditScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Dados simulados - TODO: Buscar via tRPC
  const logs: AuditLog[] = [
    { id: "1", action: "LOGIN", category: "auth", user: "João Silva", userRole: "manager", details: "Login bem-sucedido", ip: "192.168.1.100", timestamp: "08/01/2026 23:15" },
    { id: "2", action: "IMPORT_START", category: "import", user: "Pedro Lima", userRole: "technician", details: "Importação de 150 tickets iniciada", ip: "192.168.1.101", timestamp: "08/01/2026 23:10" },
    { id: "3", action: "IMPORT_SUCCESS", category: "import", user: "Sistema", userRole: "system", details: "150 tickets importados com sucesso", ip: "127.0.0.1", timestamp: "08/01/2026 23:12" },
    { id: "4", action: "MANAGER_APPROVED", category: "approval", user: "Admin Master", userRole: "master", details: "Gestor Maria Santos aprovado", ip: "192.168.1.1", timestamp: "08/01/2026 22:45" },
    { id: "5", action: "TICKET_CREATE", category: "ticket", user: "Ana Costa", userRole: "owner", details: "Ticket #1234 criado", ip: "192.168.1.102", timestamp: "08/01/2026 22:30" },
    { id: "6", action: "SUBSCRIPTION_UPGRADE", category: "subscription", user: "Construtora XYZ", userRole: "manager", details: "Plano atualizado para Professional", ip: "192.168.1.103", timestamp: "08/01/2026 22:00" },
    { id: "7", action: "LOGOUT", category: "auth", user: "Carlos Oliveira", userRole: "technician", details: "Logout realizado", ip: "192.168.1.104", timestamp: "08/01/2026 21:45" },
    { id: "8", action: "BRANDING_UPDATE", category: "settings", user: "João Silva", userRole: "manager", details: "Logo e cores atualizadas", ip: "192.168.1.100", timestamp: "08/01/2026 21:30" },
  ];

  const categories = [
    { key: null, label: "Todos", icon: "list.bullet" },
    { key: "auth", label: "Autenticação", icon: "person.fill" },
    { key: "import", label: "Importação", icon: "square.and.arrow.down" },
    { key: "approval", label: "Aprovações", icon: "checkmark.circle.fill" },
    { key: "ticket", label: "Tickets", icon: "doc.text.fill" },
    { key: "subscription", label: "Assinaturas", icon: "creditcard.fill" },
    { key: "settings", label: "Configurações", icon: "gear" },
  ];

  const getCategoryColor = (category: string) => {
    const categoryColors: Record<string, string> = {
      auth: colors.primary,
      import: colors.success,
      approval: colors.warning,
      ticket: "#6366f1",
      subscription: "#ec4899",
      settings: colors.muted,
    };
    return categoryColors[category] || colors.muted;
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || log.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleExportCSV = () => {
    // TODO: Exportar logs via tRPC
    console.log("Exportar CSV");
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={[styles.title, { color: colors.foreground }]}>
                Logs de Auditoria
              </Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                {logs.length} registros
              </Text>
            </View>
            <Pressable
              onPress={handleExportCSV}
              style={({ pressed }) => [
                styles.exportButton,
                { backgroundColor: colors.primary },
                pressed && { opacity: 0.8 },
              ]}
            >
              <IconSymbol name="square.and.arrow.up" size={18} color="#fff" />
              <Text style={styles.exportButtonText}>Exportar</Text>
            </Pressable>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Buscar por ação, usuário ou detalhes..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {categories.map((cat) => (
            <Pressable
              key={cat.key || "all"}
              onPress={() => setSelectedCategory(cat.key)}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  backgroundColor: selectedCategory === cat.key ? colors.primary : colors.surface,
                  borderColor: selectedCategory === cat.key ? colors.primary : colors.border,
                },
                pressed && { opacity: 0.8 },
              ]}
            >
              <IconSymbol
                name={cat.icon as any}
                size={16}
                color={selectedCategory === cat.key ? "#fff" : colors.muted}
              />
              <Text
                style={[
                  styles.filterChipText,
                  { color: selectedCategory === cat.key ? "#fff" : colors.foreground },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Logs List */}
        <View style={styles.logsList}>
          {filteredLogs.map((log) => (
            <View
              key={log.id}
              style={[styles.logCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.logHeader}>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(log.category) + "20" }]}>
                  <Text style={[styles.categoryBadgeText, { color: getCategoryColor(log.category) }]}>
                    {log.action}
                  </Text>
                </View>
                <Text style={[styles.logTimestamp, { color: colors.muted }]}>
                  {log.timestamp}
                </Text>
              </View>

              <Text style={[styles.logDetails, { color: colors.foreground }]}>
                {log.details}
              </Text>

              <View style={styles.logMeta}>
                <View style={styles.logMetaItem}>
                  <IconSymbol name="person.fill" size={14} color={colors.muted} />
                  <Text style={[styles.logMetaText, { color: colors.muted }]}>
                    {log.user} ({log.userRole})
                  </Text>
                </View>
                <View style={styles.logMetaItem}>
                  <IconSymbol name="network" size={14} color={colors.muted} />
                  <Text style={[styles.logMetaText, { color: colors.muted }]}>
                    {log.ip}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {filteredLogs.length === 0 && (
          <View style={styles.emptyState}>
            <IconSymbol name="doc.badge.clock.fill" size={48} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Nenhum log encontrado
            </Text>
          </View>
        )}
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
    marginBottom: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  exportButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filterScroll: {
    marginBottom: 20,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  logsList: {
    gap: 12,
  },
  logCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  logHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  logTimestamp: {
    fontSize: 12,
  },
  logDetails: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 12,
  },
  logMeta: {
    flexDirection: "row",
    gap: 20,
  },
  logMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  logMetaText: {
    fontSize: 13,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
  },
});
