import { View, Text, ScrollView, Pressable, StyleSheet, TextInput } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface User {
  id: string;
  name: string;
  email: string;
  role: "master" | "manager" | "technician" | "owner";
  company: string;
  status: "active" | "inactive" | "pending";
  lastActive: string;
}

export default function UsersScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  // Dados simulados - TODO: Buscar via tRPC
  const users: User[] = [
    { id: "1", name: "Admin Master", email: "admin@manualdeluxe.com", role: "master", company: "Manual Deluxe", status: "active", lastActive: "Agora" },
    { id: "2", name: "João Silva", email: "joao@construtoraabc.com", role: "manager", company: "Construtora ABC", status: "active", lastActive: "5 min" },
    { id: "3", name: "Maria Santos", email: "maria@edificar.com", role: "manager", company: "Edificar Ltda", status: "pending", lastActive: "2h" },
    { id: "4", name: "Pedro Lima", email: "pedro@construtoraabc.com", role: "technician", company: "Construtora ABC", status: "active", lastActive: "1h" },
    { id: "5", name: "Ana Costa", email: "ana@premium.com", role: "owner", company: "Premium Engenharia", status: "active", lastActive: "30 min" },
    { id: "6", name: "Carlos Oliveira", email: "carlos@edificar.com", role: "technician", company: "Edificar Ltda", status: "inactive", lastActive: "3d" },
  ];

  const roles = [
    { key: null, label: "Todos" },
    { key: "master", label: "Master" },
    { key: "manager", label: "Gestor" },
    { key: "technician", label: "Técnico" },
    { key: "owner", label: "Proprietário" },
  ];

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      master: "Master",
      manager: "Gestor",
      technician: "Técnico",
      owner: "Proprietário",
    };
    return labels[role] || role;
  };

  const getRoleColor = (role: string) => {
    const roleColors: Record<string, string> = {
      master: colors.error,
      manager: colors.primary,
      technician: colors.success,
      owner: colors.warning,
    };
    return roleColors[role] || colors.muted;
  };

  const getStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      active: colors.success,
      inactive: colors.muted,
      pending: colors.warning,
    };
    return statusColors[status] || colors.muted;
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = !selectedRole || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Gestão de Usuários
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {users.length} usuários cadastrados
          </Text>
        </View>

        {/* Search */}
        <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Buscar por nome, email ou empresa..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Role Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {roles.map((role) => (
            <Pressable
              key={role.key || "all"}
              onPress={() => setSelectedRole(role.key)}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  backgroundColor: selectedRole === role.key ? colors.primary : colors.surface,
                  borderColor: selectedRole === role.key ? colors.primary : colors.border,
                },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: selectedRole === role.key ? "#fff" : colors.foreground },
                ]}
              >
                {role.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Users List */}
        <View style={styles.usersList}>
          {filteredUsers.map((user) => (
            <View
              key={user.id}
              style={[styles.userCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.userHeader}>
                <View style={[styles.avatar, { backgroundColor: getRoleColor(user.role) + "20" }]}>
                  <Text style={[styles.avatarText, { color: getRoleColor(user.role) }]}>
                    {user.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={[styles.userName, { color: colors.foreground }]}>
                    {user.name}
                  </Text>
                  <Text style={[styles.userEmail, { color: colors.muted }]}>
                    {user.email}
                  </Text>
                </View>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor(user.status) }]} />
              </View>

              <View style={styles.userMeta}>
                <View style={[styles.roleBadge, { backgroundColor: getRoleColor(user.role) + "20" }]}>
                  <Text style={[styles.roleBadgeText, { color: getRoleColor(user.role) }]}>
                    {getRoleLabel(user.role)}
                  </Text>
                </View>
                <Text style={[styles.userCompany, { color: colors.muted }]}>
                  {user.company}
                </Text>
              </View>

              <View style={styles.userFooter}>
                <Text style={[styles.lastActive, { color: colors.muted }]}>
                  Último acesso: {user.lastActive}
                </Text>
                <View style={styles.userActions}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.userActionButton,
                      { backgroundColor: colors.background },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <IconSymbol name="pencil" size={16} color={colors.primary} />
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.userActionButton,
                      { backgroundColor: colors.background },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <IconSymbol name="ellipsis" size={16} color={colors.muted} />
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </View>

        {filteredUsers.length === 0 && (
          <View style={styles.emptyState}>
            <IconSymbol name="person.2.fill" size={48} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Nenhum usuário encontrado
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
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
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
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  usersList: {
    gap: 12,
  },
  userCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "700",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  userMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  userCompany: {
    fontSize: 14,
  },
  userFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  lastActive: {
    fontSize: 12,
  },
  userActions: {
    flexDirection: "row",
    gap: 8,
  },
  userActionButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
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
