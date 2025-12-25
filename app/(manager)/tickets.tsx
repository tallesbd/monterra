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

type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
type TicketPriority = "low" | "medium" | "high" | "urgent";

interface Ticket {
  id: string;
  number: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  category: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
}

const TICKETS: Ticket[] = [
  {
    id: "1",
    number: "TK-2024-001",
    title: "Vazamento no banheiro social",
    description: "Infiltração na parede do banheiro",
    property: "Edifício Grand Palais",
    unit: "Apt 1205",
    category: "Hidráulica",
    status: "open",
    priority: "high",
    createdAt: "2024-01-15T10:30:00",
    updatedAt: "2024-01-15T10:30:00",
  },
  {
    id: "2",
    number: "TK-2024-002",
    title: "Ar condicionado não funciona",
    description: "Equipamento não liga",
    property: "Torre Lumière",
    unit: "Apt 2301",
    category: "Climatização",
    status: "in_progress",
    priority: "medium",
    createdAt: "2024-01-14T14:00:00",
    updatedAt: "2024-01-15T09:00:00",
    assignedTo: "João Silva",
  },
  {
    id: "3",
    number: "TK-2024-003",
    title: "Trinca na parede da sala",
    description: "Fissura aparente próxima à janela",
    property: "Residencial Mont Blanc",
    unit: "Apt 802",
    category: "Estrutural",
    status: "open",
    priority: "urgent",
    createdAt: "2024-01-15T08:00:00",
    updatedAt: "2024-01-15T08:00:00",
  },
  {
    id: "4",
    number: "TK-2024-004",
    title: "Porta do elevador com problema",
    description: "Porta não fecha corretamente",
    property: "Edifício Grand Palais",
    unit: "Área comum",
    category: "Elevadores",
    status: "resolved",
    priority: "high",
    createdAt: "2024-01-10T11:00:00",
    updatedAt: "2024-01-14T16:00:00",
    assignedTo: "Carlos Técnico",
  },
  {
    id: "5",
    number: "TK-2024-005",
    title: "Lâmpada queimada no corredor",
    description: "Corredor do 5º andar escuro",
    property: "Torre Lumière",
    unit: "Área comum",
    category: "Elétrica",
    status: "closed",
    priority: "low",
    createdAt: "2024-01-08T09:00:00",
    updatedAt: "2024-01-09T10:00:00",
    assignedTo: "Pedro Manutenção",
  },
];

export default function ManagerTicketsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<TicketStatus | null>(null);
  const [filterProperty, setFilterProperty] = useState<string | null>(null);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case "open":
        return colors.warning;
      case "in_progress":
        return colors.primary;
      case "resolved":
        return colors.success;
      case "closed":
        return colors.muted;
    }
  };

  const getStatusLabel = (status: TicketStatus) => {
    switch (status) {
      case "open":
        return "Aberto";
      case "in_progress":
        return "Em Andamento";
      case "resolved":
        return "Resolvido";
      case "closed":
        return "Fechado";
    }
  };

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case "urgent":
        return colors.error;
      case "high":
        return colors.warning;
      case "medium":
        return colors.primary;
      case "low":
        return colors.muted;
    }
  };

  const getPriorityLabel = (priority: TicketPriority) => {
    switch (priority) {
      case "urgent":
        return "Urgente";
      case "high":
        return "Alta";
      case "medium":
        return "Média";
      case "low":
        return "Baixa";
    }
  };

  const filteredTickets = TICKETS.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.property.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !filterStatus || ticket.status === filterStatus;
    const matchesProperty = !filterProperty || ticket.property === filterProperty;
    return matchesSearch && matchesStatus && matchesProperty;
  });

  const stats = {
    open: TICKETS.filter((t) => t.status === "open").length,
    inProgress: TICKETS.filter((t) => t.status === "in_progress").length,
    resolved: TICKETS.filter((t) => t.status === "resolved").length,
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
          <Text style={[styles.title, { color: colors.foreground }]}>Tickets</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Todos os chamados de assistência técnica
          </Text>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, isLargeScreen && isWeb && styles.webStatsRow]}>
          <View style={[styles.statCard, { backgroundColor: colors.warning + "15", borderColor: colors.warning + "30" }]}>
            <Text style={[styles.statValue, { color: colors.warning }]}>{stats.open}</Text>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Abertos</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{stats.inProgress}</Text>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Em Andamento</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.success + "15", borderColor: colors.success + "30" }]}>
            <Text style={[styles.statValue, { color: colors.success }]}>{stats.resolved}</Text>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Resolvidos</Text>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchContainer, isLargeScreen && isWeb && styles.webSearchContainer]}>
          <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              style={[styles.searchInput, { color: colors.foreground }]}
              placeholder="Buscar ticket..."
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Status Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={[styles.filters, isLargeScreen && isWeb && styles.webFilters]}
        >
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
          {(["open", "in_progress", "resolved", "closed"] as TicketStatus[]).map((status) => (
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
        </ScrollView>

        {/* Tickets List */}
        <View style={[styles.ticketsList, isLargeScreen && isWeb && styles.webTicketsList]}>
          {filteredTickets.map((ticket) => (
            <Pressable
              key={ticket.id}
              onPress={() => {
                handleHaptic();
                router.push(`/ticket/${ticket.id}`);
              }}
              style={({ pressed }) => [
                styles.ticketCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && { opacity: 0.95 },
              ]}
            >
              {/* Ticket Header */}
              <View style={styles.ticketHeader}>
                <View style={styles.ticketTitleRow}>
                  <Text style={[styles.ticketNumber, { color: colors.primary }]}>
                    {ticket.number}
                  </Text>
                  <View
                    style={[
                      styles.priorityBadge,
                      { backgroundColor: getPriorityColor(ticket.priority) + "15" },
                    ]}
                  >
                    <Text style={[styles.priorityText, { color: getPriorityColor(ticket.priority) }]}>
                      {getPriorityLabel(ticket.priority)}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(ticket.status) + "15" },
                  ]}
                >
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(ticket.status) }]} />
                  <Text style={[styles.statusText, { color: getStatusColor(ticket.status) }]}>
                    {getStatusLabel(ticket.status)}
                  </Text>
                </View>
              </View>

              {/* Ticket Content */}
              <Text style={[styles.ticketTitle, { color: colors.foreground }]} numberOfLines={2}>
                {ticket.title}
              </Text>

              {/* Ticket Meta */}
              <View style={styles.ticketMeta}>
                <View style={styles.metaItem}>
                  <IconSymbol name="building.2.fill" size={14} color={colors.muted} />
                  <Text style={[styles.metaText, { color: colors.muted }]}>{ticket.property}</Text>
                </View>
                <View style={styles.metaItem}>
                  <IconSymbol name="location.fill" size={14} color={colors.muted} />
                  <Text style={[styles.metaText, { color: colors.muted }]}>{ticket.unit}</Text>
                </View>
              </View>

              {/* Ticket Footer */}
              <View style={[styles.ticketFooter, { borderTopColor: colors.border }]}>
                <View style={styles.categoryBadge}>
                  <Text style={[styles.categoryText, { color: colors.muted }]}>{ticket.category}</Text>
                </View>
                {ticket.assignedTo && (
                  <View style={styles.assignedTo}>
                    <IconSymbol name="person.fill" size={12} color={colors.muted} />
                    <Text style={[styles.assignedText, { color: colors.muted }]}>
                      {ticket.assignedTo}
                    </Text>
                  </View>
                )}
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
  filtersScroll: {
    marginBottom: 16,
  },
  filters: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
  },
  webFilters: {
    paddingHorizontal: 24,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "500",
  },
  ticketsList: {
    paddingHorizontal: 16,
  },
  webTicketsList: {
    paddingHorizontal: 24,
  },
  ticketCard: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  ticketTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ticketNumber: {
    fontSize: 13,
    fontWeight: "600",
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "600",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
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
  ticketTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  ticketMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
  ticketFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "500",
  },
  assignedTo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  assignedText: {
    fontSize: 11,
  },
});
