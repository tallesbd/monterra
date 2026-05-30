import {
  ScrollView, Text, View, TouchableOpacity,
  RefreshControl, Animated, Platform
} from "react-native";
import { useState, useCallback, useRef } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { MonterraLogotype } from "@/components/monterra-logo";

// ─── Monterra layer identity ──────────────────────────────
const LAYERS = [
  {
    id: 1, codename: "Codex", label: "Monterra Codex",
    tagline: "Manual vivo & custódia de garantias",
    icon: "book.closed.fill" as IconSymbolName,
    color: "#1C2B1A", route: "/(tabs)/codex",
    kpis: [
      { v: "14", l: "Garantias ativas", s: "2 vencem em 30 dias" },
      { v: "5d", l: "Próx. manutenção", s: "HVAC preventivo" },
    ],
  },
  {
    id: 2, codename: "Custos", label: "Monterra Custos",
    tagline: "Assistência white-glove 24/7",
    icon: "wrench.and.screwdriver.fill" as IconSymbolName,
    color: "#8B6914", route: "/(tabs)/custos",
    kpis: [
      { v: "3", l: "Chamados ativos", s: "1 aguarda aprovação" },
      { v: "4,2h", l: "SLA médio", s: "Meta: 8h ✓" },
    ],
  },
  {
    id: 3, codename: "Privatum", label: "Monterra Privatum",
    tagline: "Concierge residencial integral",
    icon: "crown.fill" as IconSymbolName,
    color: "#5C4033", route: "/(tabs)/privatum",
    kpis: [
      { v: "6", l: "Serviços esta semana", s: "Chef, spa, jardim..." },
      { v: "Amanhã", l: "Próximo", s: "Chef privativo 20h" },
    ],
  },
];

const PROPERTY = {
  name: "Grand Palais Residences",
  unit: "Cobertura 2401 · Torre Norte",
  area: "450m²",
  tier: "Privatum",
  owner: "Carlos Mendonça",
  manager: "Beatriz Andrade",
  managerId: "BZ-042",
};

type AlertSeverity = "critical" | "warning" | "info";

const ALERTS: {
  id: string; layer: number; severity: AlertSeverity; title: string;
  description: string; icon: IconSymbolName; color: string; action: string;
}[] = [
  {
    id: "a1", layer: 1, severity: "critical",
    title: "Garantia de impermeabilização expira",
    description: "Cobertura — vence em 12 dias · Ação requerida",
    icon: "exclamationmark.shield.fill", color: "#9B2335", action: "/(tabs)/codex",
  },
  {
    id: "a2", layer: 2, severity: "warning",
    title: "Ticket #142 aguarda sua aprovação",
    description: "Reparo HVAC concluído · Custos: R$ 850",
    icon: "clock.badge.exclamationmark.fill", color: "#BC6C25", action: "/(tabs)/custos",
  },
  {
    id: "a3", layer: 3, severity: "info",
    title: "Chef confirmado para amanhã · 20h",
    description: "Chef Marcos Lima · Jantar 6 convidados",
    icon: "crown.fill", color: "#8B6914", action: "/(tabs)/privatum",
  },
];

const TIMELINE: {
  id: string; date: string; label: string; sub: string;
  icon: IconSymbolName; layer: number; color: string; urgent?: boolean;
}[] = [
  { id: "t1", date: "Hoje", label: "Vistoria elétrica semestral", sub: "Siemens Certificado · Monterra Codex", icon: "bolt.fill", layer: 1, color: "#1C2B1A", urgent: true },
  { id: "t2", date: "Amanhã", label: "Chef privativo · Jantar 6 pax", sub: "Chef Marcos Lima · Monterra Privatum", icon: "crown.fill", layer: 3, color: "#5C4033" },
  { id: "t3", date: "05 Jun", label: "Revisão HVAC trimestral", sub: "Carrier Gold Partner · Monterra Custos", icon: "thermometer", layer: 2, color: "#8B6914" },
  { id: "t4", date: "08 Jun", label: "Limpeza profunda · Terraço", sub: "LuxClean Premium · Monterra Privatum", icon: "sparkles", layer: 3, color: "#5C4033" },
  { id: "t5", date: "15 Jun", label: "Renovar garantia piscina", sub: "AquaLux · Vence em 18 dias", icon: "drop.fill", layer: 1, color: "#9B2335", urgent: true },
];

const LAYER_ROUTES: Record<number, string> = { 1: "/(tabs)/codex", 2: "/(tabs)/custos", 3: "/(tabs)/privatum" };

export default function MonterraDashboard() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const hap = () => { if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.6, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setRefreshing(false), 1500);
  }, [fadeAnim]);

  const navigate = (p: string) => { hap(); router.push(p as any); };

  const severityColors: Record<AlertSeverity, { border: string; bg: string }> = {
    critical: { border: "#9B2335", bg: "#9B233508" },
    warning:  { border: "#BC6C25", bg: "#BC6C2508" },
    info:     { border: "#8B6914", bg: "#8B691408" },
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />}
      >
        {/* ── Header ──────────────────────────────── */}
        <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <MonterraLogotype size={28} />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                onPress={() => navigate("/(tabs)/assistente")}
                style={{
                  width: 40, height: 40, borderRadius: 20,
                  backgroundColor: `${colors.gold}18`,
                  borderWidth: 1, borderColor: `${colors.gold}40`,
                  alignItems: "center", justifyContent: "center",
                }}
              >
                <IconSymbol name="sparkles" size={18} color={colors.gold} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigate("/notifications")}
                style={{
                  width: 40, height: 40, borderRadius: 20,
                  backgroundColor: colors.surface,
                  borderWidth: 1, borderColor: colors.border,
                  alignItems: "center", justifyContent: "center",
                }}
              >
                <IconSymbol name="bell.fill" size={18} color={colors.primary} />
                <View style={{
                  position: "absolute", top: -1, right: -1,
                  width: 16, height: 16, borderRadius: 8,
                  backgroundColor: colors.error, alignItems: "center", justifyContent: "center",
                }}>
                  <Text style={{ fontSize: 9, fontWeight: "800", color: "#fff" }}>3</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigate("/(tabs)/perfil")}
                style={{
                  width: 40, height: 40, borderRadius: 20,
                  backgroundColor: colors.primary, alignItems: "center", justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "800", color: "#fff" }}>CM</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Property card */}
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, padding: 16,
            borderWidth: 1, borderColor: colors.border,
          }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{
                width: 44, height: 44, borderRadius: 12,
                backgroundColor: `${colors.gold}18`,
                alignItems: "center", justifyContent: "center", marginRight: 12,
              }}>
                <IconSymbol name="building.2.fill" size={22} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>{PROPERTY.name}</Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 1 }}>{PROPERTY.unit}</Text>
              </View>
              <View style={{ alignItems: "flex-end", gap: 4 }}>
                <View style={{
                  backgroundColor: `${colors.gold}18`, paddingHorizontal: 8, paddingVertical: 3,
                  borderRadius: 20, borderWidth: 1, borderColor: `${colors.gold}30`,
                }}>
                  <Text style={{ fontSize: 10, fontWeight: "700", color: colors.gold }}>{PROPERTY.tier}</Text>
                </View>
                <Text style={{ fontSize: 10, color: colors.muted }}>{PROPERTY.area}</Text>
              </View>
            </View>
            <View style={{
              marginTop: 12, paddingTop: 12, borderTopWidth: 1,
              borderTopColor: colors.border, flexDirection: "row", alignItems: "center",
            }}>
              <View style={{
                width: 26, height: 26, borderRadius: 13,
                backgroundColor: `${colors.accent}20`,
                alignItems: "center", justifyContent: "center", marginRight: 8,
              }}>
                <Text style={{ fontSize: 10, fontWeight: "700", color: colors.accent }}>BA</Text>
              </View>
              <Text style={{ fontSize: 12, color: colors.muted }}>
                Gerente Dedicado: <Text style={{ fontWeight: "700", color: colors.foreground }}>{PROPERTY.manager}</Text>
              </Text>
              <TouchableOpacity
                style={{
                  marginLeft: "auto" as any, backgroundColor: `${colors.accent}15`,
                  paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
                  flexDirection: "row", alignItems: "center", gap: 4,
                }}
                onPress={() => { hap(); }}
              >
                <IconSymbol name="message.fill" size={11} color={colors.accent} />
                <Text style={{ fontSize: 11, fontWeight: "600", color: colors.accent }}>Contato</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── AI Assistant banner ──────────────────── */}
        <TouchableOpacity
          onPress={() => navigate("/(tabs)/assistente")}
          style={{
            marginHorizontal: 24, marginBottom: 20,
            backgroundColor: colors.primary, borderRadius: 16, padding: 16,
            flexDirection: "row", alignItems: "center", gap: 12,
          }}
          activeOpacity={0.85}
        >
          <View style={{
            width: 44, height: 44, borderRadius: 22,
            backgroundColor: "rgba(255,255,255,0.15)",
            alignItems: "center", justifyContent: "center",
          }}>
            <IconSymbol name="sparkles" size={22} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Assistente Monterra IA</Text>
            <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 1 }}>
              Pergunte sobre garantias, manutenções e histórico do imóvel
            </Text>
          </View>
          <View style={{
            backgroundColor: colors.gold, paddingHorizontal: 10, paddingVertical: 5,
            borderRadius: 20,
          }}>
            <Text style={{ fontSize: 11, fontWeight: "800", color: "#fff" }}>Perguntar</Text>
          </View>
        </TouchableOpacity>

        {/* ── Alerts ──────────────────────────────── */}
        {ALERTS.length > 0 && (
          <View style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, marginBottom: 10 }}>
              <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>Alertas</Text>
              <View style={{
                backgroundColor: `${colors.error}18`, paddingHorizontal: 8, paddingVertical: 2,
                borderRadius: 10,
              }}>
                <Text style={{ fontSize: 11, fontWeight: "800", color: colors.error }}>{ALERTS.length}</Text>
              </View>
            </View>
            {ALERTS.map((alert) => {
              const sc = severityColors[alert.severity];
              return (
                <TouchableOpacity
                  key={alert.id}
                  onPress={() => navigate(alert.action)}
                  style={{
                    marginHorizontal: 24, marginBottom: 8,
                    flexDirection: "row", alignItems: "center",
                    backgroundColor: sc.bg, borderRadius: 14, padding: 14,
                    borderWidth: 1, borderColor: `${alert.color}25`,
                    borderLeftWidth: 3, borderLeftColor: alert.color,
                  }}
                  activeOpacity={0.78}
                >
                  <View style={{
                    width: 36, height: 36, borderRadius: 18,
                    backgroundColor: `${alert.color}18`,
                    alignItems: "center", justifyContent: "center", marginRight: 12,
                  }}>
                    <IconSymbol name={alert.icon} size={17} color={alert.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{alert.title}</Text>
                    <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>{alert.description}</Text>
                  </View>
                  <View style={{
                    backgroundColor: `${alert.color}18`,
                    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
                  }}>
                    <Text style={{ fontSize: 8, fontWeight: "800", color: alert.color, textTransform: "uppercase", letterSpacing: 0.5 }}>
                      {LAYERS[alert.layer - 1].codename}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── 3 Layers ────────────────────────────── */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, paddingHorizontal: 24, marginBottom: 10 }}>
            Suas Camadas
          </Text>
          {LAYERS.map((layer) => (
            <TouchableOpacity
              key={layer.id}
              onPress={() => navigate(layer.route)}
              style={{
                marginHorizontal: 24, marginBottom: 10,
                backgroundColor: colors.surface, borderRadius: 16, padding: 16,
                borderWidth: 1, borderColor: colors.border,
              }}
              activeOpacity={0.78}
            >
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <View style={{
                  width: 40, height: 40, borderRadius: 10,
                  backgroundColor: `${layer.color}15`,
                  alignItems: "center", justifyContent: "center", marginRight: 10,
                }}>
                  <IconSymbol name={layer.icon} size={19} color={layer.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Text style={{
                      fontSize: 9, fontWeight: "800", color: layer.color,
                      letterSpacing: 1.5, textTransform: "uppercase",
                    }}>
                      MONTERRA
                    </Text>
                    <View style={{
                      backgroundColor: `${layer.color}18`, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4,
                    }}>
                      <Text style={{ fontSize: 9, fontWeight: "800", color: layer.color, letterSpacing: 0.5 }}>
                        {layer.codename.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground, marginTop: 1 }}>
                    {layer.tagline}
                  </Text>
                </View>
                <IconSymbol name="chevron.right" size={14} color={colors.muted} />
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {layer.kpis.map((kpi, idx) => (
                  <View key={idx} style={{
                    flex: 1, backgroundColor: `${layer.color}07`,
                    borderRadius: 10, padding: 10,
                    borderWidth: 1, borderColor: `${layer.color}15`,
                  }}>
                    <Text style={{ fontSize: 20, fontWeight: "800", color: layer.color }}>{kpi.v}</Text>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: colors.foreground, marginTop: 1 }}>{kpi.l}</Text>
                    <Text style={{ fontSize: 10, color: colors.muted, marginTop: 1 }}>{kpi.s}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Timeline ────────────────────────────── */}
        <View style={{ paddingHorizontal: 24 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
            Próximas Ações
          </Text>
          {TIMELINE.map((item, idx) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => navigate(LAYER_ROUTES[item.layer])}
              style={{ flexDirection: "row", alignItems: "flex-start" }}
              activeOpacity={0.7}
            >
              <View style={{ alignItems: "center", width: 38, marginRight: 10 }}>
                <View style={{
                  width: 34, height: 34, borderRadius: 17,
                  backgroundColor: `${item.color}15`,
                  alignItems: "center", justifyContent: "center",
                  borderWidth: item.urgent ? 2 : 1,
                  borderColor: item.urgent ? item.color : `${item.color}40`,
                }}>
                  <IconSymbol name={item.icon} size={15} color={item.color} />
                </View>
                {idx < TIMELINE.length - 1 && (
                  <View style={{ width: 1, flex: 1, minHeight: 18, backgroundColor: colors.border, marginTop: 4 }} />
                )}
              </View>
              <View style={{ flex: 1, paddingBottom: 16 }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground, flex: 1, marginRight: 8 }}>
                    {item.label}
                  </Text>
                  <View style={{
                    backgroundColor: item.date === "Hoje" ? `${item.color}18` : `${colors.muted}12`,
                    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8,
                  }}>
                    <Text style={{
                      fontSize: 10, fontWeight: "700",
                      color: item.date === "Hoje" ? item.color : colors.muted,
                    }}>
                      {item.date}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>{item.sub}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Footer tagline ── */}
        <View style={{ alignItems: "center", paddingHorizontal: 24, paddingTop: 8 }}>
          <Text style={{
            fontSize: 11, color: colors.muted, letterSpacing: 0.5, textAlign: "center",
            fontStyle: "italic",
          }}>
            "Onde a obra termina, o patrimônio começa."
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
