import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  Platform,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

const { width } = Dimensions.get("window");
const isWeb = Platform.OS === "web";
const isLargeScreen = width > 768;

interface TeamMember {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  specialties: string[];
  status: "available" | "busy" | "offline";
  assignedTickets: number;
  completedTickets: number;
  rating: number;
  avatar?: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "1",
    name: "João Silva",
    role: "Técnico Sênior",
    company: "HidroTech Serviços",
    email: "joao.silva@hidrotech.com.br",
    phone: "(11) 99999-1111",
    specialties: ["Hidráulica", "Elétrica"],
    status: "available",
    assignedTickets: 3,
    completedTickets: 45,
    rating: 4.8,
  },
  {
    id: "2",
    name: "Carlos Técnico",
    role: "Técnico Pleno",
    company: "ElevaTech",
    email: "carlos@elevatech.com.br",
    phone: "(11) 99999-2222",
    specialties: ["Elevadores", "Automação"],
    status: "busy",
    assignedTickets: 5,
    completedTickets: 32,
    rating: 4.5,
  },
  {
    id: "3",
    name: "Pedro Manutenção",
    role: "Técnico Júnior",
    company: "ManutPro",
    email: "pedro@manutpro.com.br",
    phone: "(11) 99999-3333",
    specialties: ["Elétrica", "Pintura"],
    status: "available",
    assignedTickets: 2,
    completedTickets: 18,
    rating: 4.2,
  },
  {
    id: "4",
    name: "Ana Climatização",
    role: "Técnica Especialista",
    company: "ClimaConfort",
    email: "ana@climaconfort.com.br",
    phone: "(11) 99999-4444",
    specialties: ["Climatização", "Ventilação"],
    status: "offline",
    assignedTickets: 0,
    completedTickets: 28,
    rating: 4.9,
  },
];

export default function TeamScreen() {
  const router = useRouter();
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return colors.success;
      case "busy":
        return colors.warning;
      case "offline":
        return colors.muted;
      default:
        return colors.muted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "available":
        return "Disponível";
      case "busy":
        return "Ocupado";
      case "offline":
        return "Offline";
      default:
        return status;
    }
  };

  const filteredMembers = TEAM_MEMBERS.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.specialties.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = !filterStatus || member.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: TEAM_MEMBERS.length,
    available: TEAM_MEMBERS.filter((m) => m.status === "available").length,
    busy: TEAM_MEMBERS.filter((m) => m.status === "busy").length,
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
          <Text style={[styles.title, { color: colors.foreground }]}>Equipe Técnica</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Gerencie os técnicos e prestadores
          </Text>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, isLargeScreen && isWeb && styles.webStatsRow]}>
          <View style={[styles.statCard, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{stats.total}</Text>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Total</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.success + "15", borderColor: colors.success + "30" }]}>
            <Text style={[styles.statValue, { color: colors.success }]}>{stats.available}</Text>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Disponíveis</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.warning + "15", borderColor: colors.warning + "30" }]}>
            <Text style={[styles.statValue, { color: colors.warning }]}>{stats.busy}</Text>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Ocupados</Text>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchContainer, isLargeScreen && isWeb && styles.webSearchContainer]}>
          <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              style={[styles.searchInput, { color: colors.foreground }]}
              placeholder="Buscar técnico ou especialidade..."
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Filters */}
        <View style={[styles.filters, isLargeScreen && isWeb && styles.webFilters]}>
          <Pressable
            onPress={() => {
              handleHaptic();
              setFilterStatus(null);
            }}
            style={[
              styles.filterChip,
              { borderColor: colors.border },
              !filterStatus && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.filterText, { color: !filterStatus ? "#FFFFFF" : colors.foreground }]}>
              Todos
            </Text>
          </Pressable>
          {["available", "busy", "offline"].map((status) => (
            <Pressable
              key={status}
              onPress={() => {
                handleHaptic();
                setFilterStatus(filterStatus === status ? null : status);
              }}
              style={[
                styles.filterChip,
                { borderColor: colors.border },
                filterStatus === status && {
                  backgroundColor: getStatusColor(status),
                  borderColor: getStatusColor(status),
                },
              ]}
            >
              <View
                style={[
                  styles.filterDot,
                  { backgroundColor: filterStatus === status ? "#FFFFFF" : getStatusColor(status) },
                ]}
              />
              <Text
                style={[
                  styles.filterText,
                  { color: filterStatus === status ? "#FFFFFF" : colors.foreground },
                ]}
              >
                {getStatusLabel(status)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Team List */}
        <View style={[styles.teamList, isLargeScreen && isWeb && styles.webTeamList]}>
          {filteredMembers.map((member) => (
            <Pressable
              key={member.id}
              onPress={() => handleHaptic()}
              style={({ pressed }) => [
                styles.memberCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && { opacity: 0.95 },
              ]}
            >
              {/* Member Header */}
              <View style={styles.memberHeader}>
                <View style={styles.memberAvatar}>
                  <Text style={[styles.avatarText, { color: colors.primary }]}>
                    {member.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </Text>
                </View>
                <View style={styles.memberInfo}>
                  <Text style={[styles.memberName, { color: colors.foreground }]}>
                    {member.name}
                  </Text>
                  <Text style={[styles.memberRole, { color: colors.muted }]}>
                    {member.role} • {member.company}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(member.status) + "15" },
                  ]}
                >
                  <View
                    style={[styles.statusDot, { backgroundColor: getStatusColor(member.status) }]}
                  />
                  <Text style={[styles.statusText, { color: getStatusColor(member.status) }]}>
                    {getStatusLabel(member.status)}
                  </Text>
                </View>
              </View>

              {/* Specialties */}
              <View style={styles.specialtiesRow}>
                {member.specialties.map((specialty) => (
                  <View
                    key={specialty}
                    style={[styles.specialtyBadge, { backgroundColor: colors.primary + "10" }]}
                  >
                    <Text style={[styles.specialtyText, { color: colors.primary }]}>
                      {specialty}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Stats */}
              <View style={[styles.memberStats, { borderTopColor: colors.border }]}>
                <View style={styles.memberStat}>
                  <IconSymbol name="wrench.and.screwdriver.fill" size={16} color={colors.warning} />
                  <Text style={[styles.memberStatValue, { color: colors.foreground }]}>
                    {member.assignedTickets}
                  </Text>
                  <Text style={[styles.memberStatLabel, { color: colors.muted }]}>Atribuídos</Text>
                </View>
                <View style={styles.memberStat}>
                  <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
                  <Text style={[styles.memberStatValue, { color: colors.foreground }]}>
                    {member.completedTickets}
                  </Text>
                  <Text style={[styles.memberStatLabel, { color: colors.muted }]}>Concluídos</Text>
                </View>
                <View style={styles.memberStat}>
                  <IconSymbol name="star.fill" size={16} color={colors.warning} />
                  <Text style={[styles.memberStatValue, { color: colors.foreground }]}>
                    {member.rating.toFixed(1)}
                  </Text>
                  <Text style={[styles.memberStatLabel, { color: colors.muted }]}>Avaliação</Text>
                </View>
              </View>

              {/* Contact Actions */}
              <View style={styles.contactActions}>
                <Pressable
                  onPress={() => handleHaptic()}
                  style={[styles.contactButton, { backgroundColor: colors.primary }]}
                >
                  <IconSymbol name="phone.fill" size={16} color="#FFFFFF" />
                  <Text style={styles.contactButtonText}>Ligar</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleHaptic()}
                  style={[styles.contactButton, { backgroundColor: "#25D366" }]}
                >
                  <IconSymbol name="message.fill" size={16} color="#FFFFFF" />
                  <Text style={styles.contactButtonText}>WhatsApp</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleHaptic()}
                  style={[styles.contactButton, { backgroundColor: colors.muted }]}
                >
                  <IconSymbol name="envelope.fill" size={16} color="#FFFFFF" />
                  <Text style={styles.contactButtonText}>Email</Text>
                </Pressable>
              </View>
            </Pressable>
          ))}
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
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  webHeader: {
    paddingHorizontal: 24,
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
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  webStatsRow: {
    paddingHorizontal: 24,
    gap: 16,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  webSearchContainer: {
    paddingHorizontal: 24,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filters: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  webFilters: {
    paddingHorizontal: 24,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "500",
  },
  teamList: {
    paddingHorizontal: 16,
  },
  webTeamList: {
    paddingHorizontal: 24,
  },
  memberCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    padding: 16,
  },
  memberHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.05)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 17,
    fontWeight: "600",
  },
  memberRole: {
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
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
  specialtiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  specialtyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specialtyText: {
    fontSize: 12,
    fontWeight: "500",
  },
  memberStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
  },
  memberStat: {
    alignItems: "center",
    gap: 4,
  },
  memberStatValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  memberStatLabel: {
    fontSize: 10,
  },
  contactActions: {
    flexDirection: "row",
    gap: 8,
  },
  contactButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  contactButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
