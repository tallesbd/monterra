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

const PROPERTIES = [
  {
    id: "prop-001",
    name: "Edifício Grand Palais",
    address: "Av. Brigadeiro Faria Lima, 3500",
    city: "São Paulo - SP",
    units: 48,
    floors: 24,
    yearBuilt: 2019,
    status: "attention",
    stats: {
      openTickets: 5,
      inProgressTickets: 3,
      pendingMaintenances: 8,
      overdueMaintenances: 2,
      criticalPathologies: 1,
      totalPathologies: 6,
    },
    image: null,
  },
  {
    id: "prop-002",
    name: "Residencial Mont Blanc",
    address: "Rua Oscar Freire, 1200",
    city: "São Paulo - SP",
    units: 32,
    floors: 16,
    yearBuilt: 2020,
    status: "good",
    stats: {
      openTickets: 3,
      inProgressTickets: 2,
      pendingMaintenances: 7,
      overdueMaintenances: 0,
      criticalPathologies: 0,
      totalPathologies: 3,
    },
    image: null,
  },
  {
    id: "prop-003",
    name: "Torre Lumière",
    address: "Av. Paulista, 2500",
    city: "São Paulo - SP",
    units: 64,
    floors: 32,
    yearBuilt: 2018,
    status: "critical",
    stats: {
      openTickets: 4,
      inProgressTickets: 3,
      pendingMaintenances: 8,
      overdueMaintenances: 3,
      criticalPathologies: 2,
      totalPathologies: 9,
    },
    image: null,
  },
];

export default function PropertiesScreen() {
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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "critical":
        return "Crítico";
      case "attention":
        return "Atenção";
      case "good":
        return "Normal";
      default:
        return status;
    }
  };

  const filteredProperties = PROPERTIES.filter((property) => {
    const matchesSearch =
      property.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = !filterStatus || property.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={isLargeScreen && isWeb ? styles.webContainer : undefined}
      >
        {/* Header */}
        <View style={[styles.header, isLargeScreen && isWeb && styles.webHeader]}>
          <Text style={[styles.title, { color: colors.foreground }]}>Empreendimentos</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {PROPERTIES.length} imóveis sob gestão
          </Text>
        </View>

        {/* Search */}
        <View style={[styles.searchContainer, isLargeScreen && isWeb && styles.webSearchContainer]}>
          <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              style={[styles.searchInput, { color: colors.foreground }]}
              placeholder="Buscar empreendimento..."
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
          {["good", "attention", "critical"].map((status) => (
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

        {/* Properties List */}
        <View style={[styles.propertiesList, isLargeScreen && isWeb && styles.webPropertiesList]}>
          {filteredProperties.map((property) => (
            <Pressable
              key={property.id}
              onPress={() => {
                handleHaptic();
                router.push(`/manager/property/${property.id}` as any);
              }}
              style={({ pressed }) => [
                styles.propertyCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && { opacity: 0.95 },
              ]}
            >
              {/* Property Header */}
              <View style={styles.propertyHeader}>
                <View style={styles.propertyTitleRow}>
                  <View
                    style={[
                      styles.propertyIcon,
                      { backgroundColor: colors.primary + "15" },
                    ]}
                  >
                    <IconSymbol name="building.2.fill" size={24} color={colors.primary} />
                  </View>
                  <View style={styles.propertyInfo}>
                    <Text style={[styles.propertyName, { color: colors.foreground }]}>
                      {property.name}
                    </Text>
                    <Text style={[styles.propertyAddress, { color: colors.muted }]}>
                      {property.address}
                    </Text>
                    <Text style={[styles.propertyCity, { color: colors.muted }]}>
                      {property.city}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(property.status) + "15" },
                  ]}
                >
                  <View
                    style={[styles.statusDot, { backgroundColor: getStatusColor(property.status) }]}
                  />
                  <Text style={[styles.statusText, { color: getStatusColor(property.status) }]}>
                    {getStatusLabel(property.status)}
                  </Text>
                </View>
              </View>

              {/* Property Details */}
              <View style={[styles.propertyDetails, { borderTopColor: colors.border }]}>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailValue, { color: colors.foreground }]}>
                    {property.units}
                  </Text>
                  <Text style={[styles.detailLabel, { color: colors.muted }]}>Unidades</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailValue, { color: colors.foreground }]}>
                    {property.floors}
                  </Text>
                  <Text style={[styles.detailLabel, { color: colors.muted }]}>Andares</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailValue, { color: colors.foreground }]}>
                    {property.yearBuilt}
                  </Text>
                  <Text style={[styles.detailLabel, { color: colors.muted }]}>Ano</Text>
                </View>
              </View>

              {/* Property Stats */}
              <View style={styles.propertyStats}>
                <View style={[styles.statItem, { backgroundColor: colors.warning + "10" }]}>
                  <IconSymbol name="wrench.and.screwdriver.fill" size={16} color={colors.warning} />
                  <Text style={[styles.statValue, { color: colors.warning }]}>
                    {property.stats.openTickets}
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.muted }]}>Tickets</Text>
                </View>
                <View style={[styles.statItem, { backgroundColor: colors.primary + "10" }]}>
                  <IconSymbol name="calendar" size={16} color={colors.primary} />
                  <Text style={[styles.statValue, { color: colors.primary }]}>
                    {property.stats.pendingMaintenances}
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.muted }]}>Manutenções</Text>
                </View>
                <View style={[styles.statItem, { backgroundColor: colors.error + "10" }]}>
                  <IconSymbol name="exclamationmark.triangle.fill" size={16} color={colors.error} />
                  <Text style={[styles.statValue, { color: colors.error }]}>
                    {property.stats.criticalPathologies}
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.muted }]}>Críticas</Text>
                </View>
              </View>

              {/* View Details */}
              <View style={styles.viewDetails}>
                <Text style={[styles.viewDetailsText, { color: colors.primary }]}>
                  Ver detalhes
                </Text>
                <IconSymbol name="chevron.right" size={16} color={colors.primary} />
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
  propertiesList: {
    paddingHorizontal: 16,
  },
  webPropertiesList: {
    paddingHorizontal: 24,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  propertyCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    overflow: "hidden",
  },
  propertyHeader: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  propertyTitleRow: {
    flexDirection: "row",
    flex: 1,
  },
  propertyIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  propertyInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: 17,
    fontWeight: "600",
  },
  propertyAddress: {
    fontSize: 13,
    marginTop: 2,
  },
  propertyCity: {
    fontSize: 12,
    marginTop: 1,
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
    fontSize: 12,
    fontWeight: "600",
  },
  propertyDetails: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  detailItem: {
    flex: 1,
    alignItems: "center",
  },
  detailValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  detailLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  propertyStats: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 8,
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
  },
  viewDetails: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 4,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
