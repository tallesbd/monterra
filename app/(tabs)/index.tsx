import {
  ScrollView, Text, View, TouchableOpacity,
  RefreshControl, Animated
} from "react-native";
import { useState, useCallback, useRef } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

const PROPERTY = {
  name: "Grand Palais Residences",
  unit: "Cobertura 2401",
  tower: "Torre Norte",
  area: "450m²",
  owner: "Carlos Mendonça",
};

const ALERTS = [
  {
    id: "1", layer: 1, severity: "critical",
    title: "Garantia de impermeabilização expira",
    description: "Vence em 12 dias — Sistema: Cobertura",
    icon: "exclamationmark.shield.fill" as IconSymbolName,
    color: "#DC2626", action: "/(tabs)/manual",
  },
  {
    id: "2", layer: 2, severity: "warning",
    title: "Ticket #142 aguarda sua aprovação",
    description: "Reparo HVAC concluído — AT propõe encerramento",
    icon: "wrench.and.screwdriver.fill" as IconSymbolName,
    color: "#D97706", action: "/(tabs)/assistencia",
  },
  {
    id: "3", layer: 3, severity: "info",
    title: "Chef agendado para amanhã",
    description: "Jantar privativo • 20h • 6 convidados",
    icon: "star.fill" as IconSymbolName,
    color: "#B8860B", action: "/(tabs)/concierge",
  },
];

const LAYER_STATS = [
  {
    layer: 1, label: "Manual Vivo",
    icon: "book.fill" as IconSymbolName,
    color: "#1E3A5F",
    items: [
      { label: "Garantias ativas", value: "14", sub: "2 vencem em 30 dias" },
      { label: "Próx. manutenção", value: "5 dias", sub: "HVAC preventivo" },
    ],
  },
  {
    layer: 2, label: "Assistência",
    icon: "wrench.and.screwdriver.fill" as IconSymbolName,
    color: "#0EA5E9",
    items: [
      { label: "Tickets abertos", value: "3", sub: "1 urgente" },
      { label: "SLA médio", value: "4,2h", sub: "Acima da meta" },
    ],
  },
  {
    layer: 3, label: "Concierge",
    icon: "star.fill" as IconSymbolName,
    color: "#B8860B",
    items: [
      { label: "Serviços esta semana", value: "6", sub: "Chef, limpeza, jardinagem" },
      { label: "Próx. serviço", value: "Amanhã", sub: "Chef privativo 20h" },
    ],
  },
];

const UPCOMING_ACTIONS = [
  { id: "1", date: "Hoje", label: "Vistoria elétrica semestral", icon: "bolt.fill" as IconSymbolName, layer: 1, color: "#1E3A5F" },
  { id: "2", date: "Amanhã", label: "Chef privativo — Jantar 6 pax", icon: "star.fill" as IconSymbolName, layer: 3, color: "#B8860B" },
  { id: "3", date: "05 Jun", label: "Revisão HVAC trimestral", icon: "thermometer" as IconSymbolName, layer: 1, color: "#1E3A5F" },
  { id: "4", date: "08 Jun", label: "Limpeza profunda — Terraço", icon: "house.fill" as IconSymbolName, layer: 3, color: "#B8860B" },
  { id: "5", date: "15 Jun", label: "Renovação garantia piscina", icon: "drop.fill" as IconSymbolName, layer: 1, color: "#DC2626" },
];

const LAYER_ROUTES: Record<number, string> = {
  1: "/(tabs)/manual",
  2: "/(tabs)/assistencia",
  3: "/(tabs)/concierge",
};

export default function DashboardScreen() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.5, duration: 200, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setRefreshing(false), 1500);
  }, [fadeAnim]);

  const handleHaptic = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const navigate = (path: string) => {
    handleHaptic();
    router.push(path as any);
  };

  const severityColor = (s: string) => {
    if (s === "critical") return colors.error;
    if (s === "warning") return colors.warning;
    return colors.gold;
  };

  const severityBg = (s: string) => {
    if (s === "critical") return "#DC262615";
    if (s === "warning") return "#D9770615";
    return "#B8860B15";
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />
        }
      >
        {/* ── Header ── */}
        <View
          style={{
            paddingHorizontal: 24, paddingTop: 20, paddingBottom: 24,
          }}
        >
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text style={{ fontSize: 13, color: colors.muted, letterSpacing: 1, textTransform: "uppercase", fontWeight: "600" }}>
                Bem-vindo
              </Text>
              <Text style={{ fontSize: 22, fontWeight: "700", color: colors.foreground, marginTop: 2 }}>
                {PROPERTY.owner}
              </Text>
            </View>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => navigate("/notifications")}
                style={{
                  width: 42, height: 42, borderRadius: 21,
                  backgroundColor: colors.surface, borderWidth: 1,
                  borderColor: colors.border, alignItems: "center", justifyContent: "center",
                }}
                activeOpacity={0.7}
              >
                <IconSymbol name="bell.fill" size={18} color={colors.primary} />
                <View style={{
                  position: "absolute", top: -2, right: -2,
                  width: 16, height: 16, borderRadius: 8,
                  backgroundColor: colors.error, alignItems: "center", justifyContent: "center",
                }}>
                  <Text style={{ fontSize: 9, fontWeight: "700", color: "#fff" }}>3</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigate("/(tabs)/profile")}
                style={{
                  width: 42, height: 42, borderRadius: 21,
                  backgroundColor: colors.primary, alignItems: "center", justifyContent: "center",
                }}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
                  {PROPERTY.owner.charAt(0)}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Property Badge */}
          <View style={{
            marginTop: 16, flexDirection: "row", alignItems: "center",
            backgroundColor: colors.surface, borderRadius: 14, padding: 14,
            borderWidth: 1, borderColor: colors.border,
          }}>
            <View style={{
              width: 40, height: 40, borderRadius: 10,
              backgroundColor: `${colors.gold}20`, alignItems: "center", justifyContent: "center", marginRight: 12,
            }}>
              <IconSymbol name="building.2.fill" size={20} color={colors.gold} />
            </View>
            <View className="flex-1">
              <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{PROPERTY.name}</Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 1 }}>{PROPERTY.unit} • {PROPERTY.tower}</Text>
            </View>
            <View style={{
              backgroundColor: `${colors.gold}18`, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
            }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: colors.gold }}>{PROPERTY.area}</Text>
            </View>
          </View>
        </View>

        {/* ── Alerts ── */}
        {ALERTS.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <View className="flex-row items-center justify-between px-6 mb-3">
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>Alertas</Text>
              <View style={{
                backgroundColor: `${colors.error}20`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10,
              }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: colors.error }}>{ALERTS.length}</Text>
              </View>
            </View>
            {ALERTS.map((alert) => (
              <TouchableOpacity
                key={alert.id}
                onPress={() => navigate(alert.action)}
                style={{
                  marginHorizontal: 24, marginBottom: 8, flexDirection: "row", alignItems: "center",
                  backgroundColor: severityBg(alert.severity), borderRadius: 14, padding: 14,
                  borderWidth: 1, borderColor: `${severityColor(alert.severity)}30`,
                  borderLeftWidth: 3, borderLeftColor: severityColor(alert.severity),
                }}
                activeOpacity={0.75}
              >
                <View style={{
                  width: 36, height: 36, borderRadius: 18,
                  backgroundColor: `${severityColor(alert.severity)}20`,
                  alignItems: "center", justifyContent: "center", marginRight: 12,
                }}>
                  <IconSymbol name={alert.icon} size={17} color={severityColor(alert.severity)} />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{alert.title}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>{alert.description}</Text>
                </View>
                <View style={{
                  backgroundColor: `${colors.muted}20`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8,
                }}>
                  <Text style={{ fontSize: 9, fontWeight: "700", color: colors.muted, textTransform: "uppercase" }}>
                    C{alert.layer}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ── 3 Layers Quick Access ── */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, paddingHorizontal: 24, marginBottom: 12 }}>
            Suas Camadas
          </Text>
          {LAYER_STATS.map((layer) => (
            <TouchableOpacity
              key={layer.layer}
              onPress={() => navigate(LAYER_ROUTES[layer.layer])}
              style={{
                marginHorizontal: 24, marginBottom: 10,
                backgroundColor: colors.surface, borderRadius: 16, padding: 16,
                borderWidth: 1, borderColor: colors.border,
              }}
              activeOpacity={0.75}
            >
              <View className="flex-row items-center mb-12px">
                <View style={{
                  width: 38, height: 38, borderRadius: 10,
                  backgroundColor: `${layer.color}18`, alignItems: "center", justifyContent: "center", marginRight: 10,
                }}>
                  <IconSymbol name={layer.icon} size={19} color={layer.color} />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: 13, fontWeight: "700", color: layer.color, letterSpacing: 0.5, textTransform: "uppercase" }}>
                    Camada {layer.layer}
                  </Text>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{layer.label}</Text>
                </View>
                <IconSymbol name="chevron.right" size={16} color={colors.muted} />
              </View>
              <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
                {layer.items.map((item, idx) => (
                  <View key={idx} style={{
                    flex: 1, backgroundColor: `${layer.color}08`, borderRadius: 10, padding: 10,
                  }}>
                    <Text style={{ fontSize: 20, fontWeight: "800", color: layer.color }}>{item.value}</Text>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: colors.foreground, marginTop: 2 }}>{item.label}</Text>
                    <Text style={{ fontSize: 10, color: colors.muted, marginTop: 1 }}>{item.sub}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Upcoming Actions Timeline ── */}
        <View style={{ paddingHorizontal: 24 }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
            Próximas Ações
          </Text>
          {UPCOMING_ACTIONS.map((action, index) => (
            <TouchableOpacity
              key={action.id}
              onPress={() => navigate(LAYER_ROUTES[action.layer])}
              style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 0 }}
              activeOpacity={0.7}
            >
              {/* Timeline line */}
              <View style={{ alignItems: "center", width: 40, marginRight: 12 }}>
                <View style={{
                  width: 32, height: 32, borderRadius: 16,
                  backgroundColor: `${action.color}20`, alignItems: "center", justifyContent: "center",
                  borderWidth: 2, borderColor: action.color,
                }}>
                  <IconSymbol name={action.icon} size={14} color={action.color} />
                </View>
                {index < UPCOMING_ACTIONS.length - 1 && (
                  <View style={{ width: 1, flex: 1, minHeight: 20, backgroundColor: colors.border, marginTop: 4 }} />
                )}
              </View>
              <View style={{
                flex: 1, paddingBottom: 16,
                borderBottomWidth: index < UPCOMING_ACTIONS.length - 1 ? 0 : 0,
              }}>
                <View className="flex-row items-center justify-between">
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground, flex: 1, marginRight: 8 }}>
                    {action.label}
                  </Text>
                  <View style={{
                    backgroundColor: action.date === "Hoje" ? `${action.color}20` : `${colors.muted}15`,
                    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
                  }}>
                    <Text style={{
                      fontSize: 11, fontWeight: "700",
                      color: action.date === "Hoje" ? action.color : colors.muted,
                    }}>
                      {action.date}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                  Camada {action.layer} • {LAYER_STATS[action.layer - 1].label}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
