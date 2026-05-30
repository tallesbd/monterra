/**
 * Monterra Custos — Layer 02
 * Assistência Técnica White-Glove: Tickets SLA, Fornecedores NDA, Monitoramento 24/7
 */
import {
  ScrollView, Text, View, TouchableOpacity,
  TextInput, Modal, RefreshControl, Animated,
} from "react-native";
import { useState, useRef, useCallback } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// ─── Types ───────────────────────────────────────────────
type TicketStatus = "open" | "in_progress" | "resolved" | "escalated";
type TicketPriority = "critical" | "high" | "medium" | "low";
type SLATier = "platinum" | "gold" | "standard";

interface Ticket {
  id: string;
  title: string;
  system: string;
  status: TicketStatus;
  priority: TicketPriority;
  sla: SLATier;
  openedAt: string;
  slaHours: number;
  elapsedHours: number;
  assignee?: string;
  description: string;
  icon: IconSymbolName;
  updates: string[];
}

interface Supplier {
  id: string;
  name: string;
  specialty: string;
  tier: "master" | "premium" | "certified";
  nda: boolean;
  responseTime: string;
  rating: number;
  icon: IconSymbolName;
  contact: string;
  availa24h: boolean;
  certifications: string[];
}

interface MonitorPoint {
  id: string;
  name: string;
  status: "normal" | "warning" | "critical";
  value: string;
  unit: string;
  icon: IconSymbolName;
  lastCheck: string;
  trend: "stable" | "rising" | "falling";
}

// ─── Demo Data ────────────────────────────────────────────
const TICKETS: Ticket[] = [
  {
    id: "t1", title: "HVAC Zona Norte — Variação temperatura +3°C",
    system: "Climatização", status: "escalated", priority: "critical", sla: "platinum",
    openedAt: "Hoje, 08:42", slaHours: 4, elapsedHours: 3.2,
    assignee: "Ricardo Monteiro (Carrier Gold)",
    description: "Sensor ZN-03 registrou desvio de 3°C acima do setpoint. Possível falha no expansor.",
    icon: "thermometer",
    updates: [
      "08:42 — Alerta automático disparado pelo sensor ZN-03",
      "09:15 — Ricardo Monteiro acionado via protocolo Platinum",
      "10:00 — Técnico a caminho. ETA 11h30",
    ],
  },
  {
    id: "t2", title: "Portão eletrônico — Falha no sensor de fechamento",
    system: "Automação", status: "in_progress", priority: "high", sla: "gold",
    openedAt: "Ontem, 16:20", slaHours: 8, elapsedHours: 5.4,
    assignee: "Lucas Ferreira (Control4)",
    description: "Sensor de fim de curso do portão principal não reportando estado fechado.",
    icon: "cpu.fill",
    updates: [
      "16:20 — Ticket aberto pelo proprietário",
      "17:05 — Diagnóstico remoto realizado — sensor com falha intermitente",
      "09:00 — Peça de reposição encomendada. Previsão de instalação: hoje, 14h",
    ],
  },
  {
    id: "t3", title: "Bomba de recirculação piscina — Ruído excessivo",
    system: "Hidráulica", status: "open", priority: "medium", sla: "gold",
    openedAt: "Hoje, 11:30", slaHours: 24, elapsedHours: 1.5,
    assignee: undefined,
    description: "Bomba de recirculação da piscina apresentando ruído atípico durante operação.",
    icon: "drop.circle.fill",
    updates: [
      "11:30 — Ticket criado. Aguardando alocação de técnico.",
    ],
  },
  {
    id: "t4", title: "Iluminação cênica terraço — 3 spots queimados",
    system: "Elétrica", status: "resolved", priority: "low", sla: "standard",
    openedAt: "25 Mai", slaHours: 72, elapsedHours: 48,
    assignee: "Marcos Alves (Siemens)",
    description: "Três spots de LED da linha cênica do terraço precisam de substituição.",
    icon: "bolt.fill",
    updates: [
      "10:15 — Ticket criado",
      "14:00 — Técnico agendado para dia seguinte",
      "09:30 — Spots substituídos, sistema normalizado. NF enviada por e-mail.",
    ],
  },
];

const SUPPLIERS: Supplier[] = [
  {
    id: "s1", name: "Carrier Gold Partner", specialty: "HVAC e Climatização Premium",
    tier: "master", nda: true, responseTime: "2h — 24/7", rating: 4.9,
    icon: "thermometer", contact: "(11) 99800-0001",
    availa24h: true, certifications: ["Carrier Gold", "ABRAVA", "ISO 9001"],
  },
  {
    id: "s2", name: "Control4 Premium Integrator", specialty: "Automação e Smart Home",
    tier: "master", nda: true, responseTime: "2h — 24/7", rating: 4.8,
    icon: "cpu.fill", contact: "(11) 99800-0002",
    availa24h: true, certifications: ["Control4 Diamond", "KNX Certified", "Crestron"],
  },
  {
    id: "s3", name: "Siemens Eletrotécnica", specialty: "Instalações Elétricas e Automação Industrial",
    tier: "premium", nda: false, responseTime: "4h úteis", rating: 4.7,
    icon: "bolt.fill", contact: "(11) 99800-0003",
    availa24h: false, certifications: ["Siemens Certified", "ABNT NBR 5410"],
  },
  {
    id: "s4", name: "AquaLux Services", specialty: "Piscinas, Spas e Hidromassagem",
    tier: "premium", nda: true, responseTime: "4h — 24/7", rating: 4.6,
    icon: "drop.circle.fill", contact: "(11) 99800-0004",
    availa24h: true, certifications: ["ABNT NBR 10339", "Pool & Spa Certified"],
  },
  {
    id: "s5", name: "HidroTech Premium", specialty: "Impermeabilização e Patologias",
    tier: "premium", nda: true, responseTime: "6h úteis", rating: 4.8,
    icon: "drop.fill", contact: "(11) 99800-0005",
    availa24h: false, certifications: ["ABNT NBR 9575", "Vedaflex Certified"],
  },
  {
    id: "s6", name: "Casagrande Mármores", specialty: "Revestimentos em Pedras Naturais",
    tier: "certified", nda: false, responseTime: "24h úteis", rating: 4.5,
    icon: "square.fill", contact: "(11) 99800-0006",
    availa24h: false, certifications: ["Membrana ISO", "Sindicato das Pedras SP"],
  },
];

const MONITOR_POINTS: MonitorPoint[] = [
  { id: "mp1", name: "Temperatura — Zona Norte", status: "warning", value: "23.3", unit: "°C", icon: "thermometer", lastCheck: "há 2 min", trend: "rising" },
  { id: "mp2", name: "Temperatura — Zona Sul", status: "normal", value: "21.8", unit: "°C", icon: "thermometer", lastCheck: "há 2 min", trend: "stable" },
  { id: "mp3", name: "Pressão Hidráulica — Geral", status: "normal", value: "2.8", unit: "bar", icon: "drop.fill", lastCheck: "há 5 min", trend: "stable" },
  { id: "mp4", name: "Consumo Elétrico — Geral", status: "normal", value: "48.2", unit: "kW", icon: "bolt.fill", lastCheck: "há 1 min", trend: "falling" },
  { id: "mp5", name: "Portão Principal", status: "normal", value: "Fechado", unit: "", icon: "cpu.fill", lastCheck: "há 1 min", trend: "stable" },
  { id: "mp6", name: "Câmeras CFTV — Online", status: "normal", value: "14/14", unit: "cams", icon: "eye.fill", lastCheck: "há 30 seg", trend: "stable" },
  { id: "mp7", name: "UPS — Backup Energia", status: "normal", value: "87", unit: "%", icon: "bolt.circle.fill", lastCheck: "há 3 min", trend: "stable" },
  { id: "mp8", name: "pH Piscina", status: "critical", value: "6.4", unit: "pH", icon: "drop.circle.fill", lastCheck: "há 15 min", trend: "falling" },
];

type ActiveSection = "tickets" | "fornecedores" | "monitoramento";

// ─── Helpers ──────────────────────────────────────────────
function slaColor(pct: number, colors: ReturnType<typeof useColors>) {
  if (pct >= 85) return colors.error;
  if (pct >= 60) return colors.warning;
  return colors.success;
}

function ticketStatusLabel(s: TicketStatus) {
  const m: Record<TicketStatus, string> = {
    open: "ABERTO", in_progress: "EM ANDAMENTO", resolved: "RESOLVIDO", escalated: "ESCALADO",
  };
  return m[s];
}

function priorityLabel(p: TicketPriority) {
  const m: Record<TicketPriority, string> = {
    critical: "CRÍTICO", high: "ALTO", medium: "MÉDIO", low: "BAIXO",
  };
  return m[p];
}

function priorityColor(p: TicketPriority, colors: ReturnType<typeof useColors>) {
  if (p === "critical") return colors.error;
  if (p === "high") return colors.warning;
  if (p === "medium") return colors.gold;
  return colors.muted;
}

function monitorStatusColor(s: MonitorPoint["status"], colors: ReturnType<typeof useColors>) {
  if (s === "normal") return colors.success;
  if (s === "warning") return colors.warning;
  return colors.error;
}

// ─── Main Screen ──────────────────────────────────────────
export default function CustosScreen() {
  const colors = useColors();
  const [section, setSection] = useState<ActiveSection>("tickets");
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [filterTicket, setFilterTicket] = useState<TicketStatus | "all">("all");
  const [refreshing, setRefreshing] = useState(false);
  const spinAnim = useRef(new Animated.Value(0)).current;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1200));
    setRefreshing(false);
  }, []);

  const filteredTickets = filterTicket === "all" ? TICKETS : TICKETS.filter(t => t.status === filterTicket);

  const openCount = TICKETS.filter(t => t.status === "open" || t.status === "escalated").length;
  const criticalCount = TICKETS.filter(t => t.priority === "critical").length;
  const resolvedCount = TICKETS.filter(t => t.status === "resolved").length;
  const warningMonitors = MONITOR_POINTS.filter(m => m.status !== "normal").length;

  const tabs: { key: ActiveSection; label: string; icon: IconSymbolName }[] = [
    { key: "tickets", label: "Tickets", icon: "wrench.and.screwdriver.fill" },
    { key: "fornecedores", label: "Fornecedores", icon: "building.2.fill" },
    { key: "monitoramento", label: "Monitor", icon: "eye.fill" },
  ];

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />}
      >
        {/* ── Header ── */}
        <View style={{ padding: 20, paddingTop: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
            <View style={{
              width: 36, height: 36, borderRadius: 10,
              backgroundColor: `${colors.gold}18`, alignItems: "center", justifyContent: "center", marginRight: 10,
            }}>
              <IconSymbol name="wrench.and.screwdriver.fill" size={18} color={colors.gold} />
            </View>
            <View>
              <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground, letterSpacing: -0.3 }}>
                Monterra Custos
              </Text>
              <Text style={{ fontSize: 11, color: colors.muted, letterSpacing: 0.8, textTransform: "uppercase" }}>
                Assistência White-Glove · SLA Platinum
              </Text>
            </View>
          </View>
        </View>

        {/* ── KPI Strip ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingBottom: 4 }}>
          {[
            { label: "Abertos", value: openCount.toString(), color: colors.warning, icon: "exclamationmark.circle.fill" as IconSymbolName },
            { label: "Críticos", value: criticalCount.toString(), color: colors.error, icon: "flame.fill" as IconSymbolName },
            { label: "Resolvidos", value: resolvedCount.toString(), color: colors.success, icon: "checkmark.circle.fill" as IconSymbolName },
            { label: "Alertas 24h", value: warningMonitors.toString(), color: colors.gold, icon: "eye.fill" as IconSymbolName },
          ].map((kpi, i) => (
            <View key={i} style={{
              backgroundColor: colors.surface, borderRadius: 14, padding: 14, minWidth: 100,
              borderTopWidth: 3, borderTopColor: kpi.color,
              shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
            }}>
              <IconSymbol name={kpi.icon} size={18} color={kpi.color} />
              <Text style={{ fontSize: 18, fontWeight: "800", color: kpi.color, marginTop: 6 }}>
                {kpi.value}
              </Text>
              <Text style={{ fontSize: 10, color: colors.muted, marginTop: 2 }}>{kpi.label}</Text>
            </View>
          ))}
        </ScrollView>

        {/* ── Section Tabs ── */}
        <View style={{ flexDirection: "row", margin: 20, backgroundColor: colors.cream, borderRadius: 14, padding: 4 }}>
          {tabs.map(t => (
            <TouchableOpacity
              key={t.key}
              onPress={() => { setSection(t.key); Haptics.selectionAsync(); }}
              style={{
                flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                paddingVertical: 9, paddingHorizontal: 6, borderRadius: 10, gap: 4,
                backgroundColor: section === t.key ? colors.surface : "transparent",
                shadowColor: section === t.key ? "#000" : "transparent",
                shadowOpacity: 0.06, shadowRadius: 4, elevation: section === t.key ? 2 : 0,
              }}
            >
              <IconSymbol name={t.icon} size={13} color={section === t.key ? colors.gold : colors.muted} />
              <Text style={{
                fontSize: 11, fontWeight: "700",
                color: section === t.key ? colors.gold : colors.muted,
              }}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ══ SECTION: TICKETS ══ */}
        {section === "tickets" && (
          <View style={{ paddingHorizontal: 20 }}>
            {/* Emergency Button */}
            <TouchableOpacity
              style={{
                backgroundColor: colors.error, borderRadius: 14, padding: 16,
                flexDirection: "row", alignItems: "center", justifyContent: "center",
                gap: 10, marginBottom: 16,
                shadowColor: colors.error, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
              }}
              onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)}
            >
              <IconSymbol name="phone.fill" size={20} color="#fff" />
              <Text style={{ fontSize: 15, fontWeight: "800", color: "#fff", letterSpacing: 0.5 }}>
                EMERGÊNCIA 24/7 — Acionar Gerente
              </Text>
            </TouchableOpacity>

            {/* Filter chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 14 }}>
              {([["all", "Todos"], ["open", "Abertos"], ["in_progress", "Em Andamento"], ["escalated", "Escalados"], ["resolved", "Resolvidos"]] as const).map(([k, l]) => (
                <TouchableOpacity
                  key={k}
                  onPress={() => { setFilterTicket(k); Haptics.selectionAsync(); }}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
                    backgroundColor: filterTicket === k ? colors.gold : colors.surface,
                    borderWidth: 1,
                    borderColor: filterTicket === k ? colors.gold : colors.border,
                  }}
                >
                  <Text style={{
                    fontSize: 11, fontWeight: "600",
                    color: filterTicket === k ? "#fff" : colors.muted,
                  }}>
                    {l}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {filteredTickets.map(t => {
              const slaPct = Math.min(100, (t.elapsedHours / t.slaHours) * 100);
              const sc = slaColor(slaPct, colors);
              const pc = priorityColor(t.priority, colors);
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => { setSelected(t); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12,
                    borderLeftWidth: 3, borderLeftColor: pc,
                    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 10 }}>
                    <View style={{
                      width: 38, height: 38, borderRadius: 10,
                      backgroundColor: `${pc}18`, alignItems: "center", justifyContent: "center", marginRight: 12,
                    }}>
                      <IconSymbol name={t.icon} size={18} color={pc} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground }} numberOfLines={1}>
                        {t.title}
                      </Text>
                      <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                        {t.system} · {t.openedAt}
                      </Text>
                      {t.assignee && (
                        <Text style={{ fontSize: 11, color: colors.muted }}>Resp: {t.assignee}</Text>
                      )}
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 4 }}>
                      <View style={{ backgroundColor: `${pc}18`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>
                        <Text style={{ fontSize: 9, fontWeight: "800", color: pc }}>{priorityLabel(t.priority)}</Text>
                      </View>
                      <View style={{ backgroundColor: `${colors.accent}15`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>
                        <Text style={{ fontSize: 9, fontWeight: "800", color: colors.accent }}>
                          {ticketStatusLabel(t.status)}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {/* SLA Bar */}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={{ fontSize: 10, color: colors.muted, width: 28 }}>SLA</Text>
                    <View style={{ flex: 1, height: 6, backgroundColor: `${sc}20`, borderRadius: 3 }}>
                      <View style={{ width: `${slaPct}%`, height: 6, backgroundColor: sc, borderRadius: 3 }} />
                    </View>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: sc, width: 42, textAlign: "right" }}>
                      {slaPct.toFixed(0)}%
                    </Text>
                    <View style={{ backgroundColor: `${colors.gold}18`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>
                      <Text style={{ fontSize: 9, fontWeight: "800", color: colors.gold }}>
                        {t.sla.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* New Ticket CTA */}
            <TouchableOpacity
              style={{
                backgroundColor: `${colors.gold}15`, borderRadius: 14, padding: 16,
                borderWidth: 1.5, borderColor: `${colors.gold}30`, borderStyle: "dashed",
                alignItems: "center", marginTop: 4, marginBottom: 8,
              }}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <IconSymbol name="plus.circle.fill" size={24} color={colors.gold} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.gold, marginTop: 6 }}>
                Abrir Novo Ticket
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ══ SECTION: FORNECEDORES ══ */}
        {section === "fornecedores" && (
          <View style={{ paddingHorizontal: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Rede Credenciada Monterra
            </Text>
            {SUPPLIERS.map(s => (
              <TouchableOpacity
                key={s.id}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                style={{
                  backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12,
                  borderWidth: s.tier === "master" ? 1.5 : 0,
                  borderColor: s.tier === "master" ? `${colors.gold}50` : "transparent",
                  shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 10 }}>
                  <View style={{
                    width: 42, height: 42, borderRadius: 10,
                    backgroundColor: `${colors.gold}18`, alignItems: "center", justifyContent: "center", marginRight: 12,
                  }}>
                    <IconSymbol name={s.icon} size={20} color={colors.gold} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: "800", color: colors.foreground }}>{s.name}</Text>
                    <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>{s.specialty}</Text>
                    <Text style={{ fontSize: 11, color: colors.muted }}>Resp: {s.responseTime}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <View style={{
                      backgroundColor: s.tier === "master"
                        ? `${colors.gold}25`
                        : s.tier === "premium"
                        ? `${colors.primary}15`
                        : `${colors.muted}15`,
                      paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
                    }}>
                      <Text style={{
                        fontSize: 9, fontWeight: "800", letterSpacing: 0.5,
                        color: s.tier === "master" ? colors.gold : s.tier === "premium" ? colors.primary : colors.muted,
                      }}>
                        {s.tier.toUpperCase()}
                      </Text>
                    </View>
                    {s.nda && (
                      <View style={{
                        backgroundColor: `${colors.earth}18`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
                        borderWidth: 1, borderColor: `${colors.earth}40`,
                      }}>
                        <Text style={{ fontSize: 9, fontWeight: "800", color: colors.earth }}>NDA</Text>
                      </View>
                    )}
                    {s.availa24h && (
                      <View style={{ backgroundColor: `${colors.success}18`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>
                        <Text style={{ fontSize: 9, fontWeight: "800", color: colors.success }}>24/7</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <View style={{ flexDirection: "row", gap: 4 }}>
                    {s.certifications.slice(0, 2).map((c, i) => (
                      <View key={i} style={{
                        backgroundColor: `${colors.accent}12`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
                      }}>
                        <Text style={{ fontSize: 9, color: colors.accent, fontWeight: "600" }}>{c}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <IconSymbol name="star.fill" size={12} color={colors.gold} />
                    <Text style={{ fontSize: 12, fontWeight: "700", color: colors.gold }}>{s.rating}</Text>
                    <TouchableOpacity
                      style={{
                        backgroundColor: colors.gold, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginLeft: 8,
                      }}
                      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
                    >
                      <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>Contatar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ══ SECTION: MONITORAMENTO ══ */}
        {section === "monitoramento" && (
          <View style={{ paddingHorizontal: 20 }}>
            {/* Status Summary */}
            <View style={{
              backgroundColor: MONITOR_POINTS.some(m => m.status === "critical")
                ? `${colors.error}15`
                : MONITOR_POINTS.some(m => m.status === "warning")
                ? `${colors.warning}15`
                : `${colors.success}15`,
              borderRadius: 14, padding: 16, marginBottom: 16,
              flexDirection: "row", alignItems: "center", gap: 12,
            }}>
              <IconSymbol
                name={
                  MONITOR_POINTS.some(m => m.status === "critical") ? "exclamationmark.triangle.fill"
                  : MONITOR_POINTS.some(m => m.status === "warning") ? "exclamationmark.circle.fill"
                  : "checkmark.shield.fill"
                }
                size={28}
                color={
                  MONITOR_POINTS.some(m => m.status === "critical") ? colors.error
                  : MONITOR_POINTS.some(m => m.status === "warning") ? colors.warning
                  : colors.success
                }
              />
              <View>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.foreground }}>
                  {MONITOR_POINTS.filter(m => m.status !== "normal").length} alertas ativos
                </Text>
                <Text style={{ fontSize: 11, color: colors.muted }}>
                  {MONITOR_POINTS.filter(m => m.status === "normal").length} pontos normais · Atualizado há 30s
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {MONITOR_POINTS.map(mp => {
                const sc = monitorStatusColor(mp.status, colors);
                return (
                  <View key={mp.id} style={{
                    flex: 1, minWidth: "45%", backgroundColor: colors.surface, borderRadius: 14, padding: 14,
                    borderTopWidth: 3, borderTopColor: sc,
                    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
                  }}>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <IconSymbol name={mp.icon} size={16} color={sc} />
                      <View style={{
                        width: 8, height: 8, borderRadius: 4, backgroundColor: sc,
                        shadowColor: sc, shadowOpacity: 0.6, shadowRadius: 3,
                      }} />
                    </View>
                    <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground }}>
                      {mp.value}{mp.unit && <Text style={{ fontSize: 12, color: colors.muted }}> {mp.unit}</Text>}
                    </Text>
                    <Text style={{ fontSize: 10, color: colors.foreground, fontWeight: "600", marginTop: 4 }} numberOfLines={2}>
                      {mp.name}
                    </Text>
                    <Text style={{ fontSize: 9, color: colors.muted, marginTop: 2 }}>{mp.lastCheck}</Text>
                    {mp.trend !== "stable" && (
                      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4, gap: 3 }}>
                        <IconSymbol
                          name={mp.trend === "rising" ? "arrow.up.circle.fill" : "arrow.down.circle.fill"}
                          size={12}
                          color={mp.trend === "rising" ? colors.warning : colors.success}
                        />
                        <Text style={{ fontSize: 9, color: mp.trend === "rising" ? colors.warning : colors.success }}>
                          {mp.trend === "rising" ? "Subindo" : "Caindo"}
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* ── Ticket Detail Modal ── */}
      <Modal
        visible={selected !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelected(null)}
      >
        {selected && (
          <View style={{ flex: 1, backgroundColor: colors.background }}>
            <View style={{
              flexDirection: "row", alignItems: "center", justifyContent: "space-between",
              padding: 20, borderBottomWidth: 1, borderBottomColor: colors.border,
            }}>
              <Text style={{ fontSize: 17, fontWeight: "800", color: colors.foreground }}>
                #{selected.id.toUpperCase()} · {selected.system}
              </Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ padding: 20 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
                {selected.title}
              </Text>
              <Text style={{ fontSize: 13, color: colors.muted, lineHeight: 20, marginBottom: 16 }}>
                {selected.description}
              </Text>
              {/* SLA */}
              <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 16, marginBottom: 16 }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
                  SLA {selected.sla.toUpperCase()} — {selected.slaHours}h máximo
                </Text>
                <View style={{ height: 8, backgroundColor: `${colors.muted}30`, borderRadius: 4, overflow: "hidden" }}>
                  <View style={{
                    width: `${Math.min(100, (selected.elapsedHours / selected.slaHours) * 100)}%`,
                    height: 8,
                    backgroundColor: slaColor((selected.elapsedHours / selected.slaHours) * 100, colors),
                    borderRadius: 4,
                  }} />
                </View>
                <Text style={{ fontSize: 11, color: colors.muted, marginTop: 6 }}>
                  {selected.elapsedHours}h decorridas de {selected.slaHours}h
                </Text>
              </View>
              {/* Timeline */}
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
                Histórico de Atualizações
              </Text>
              {selected.updates.map((upd, i) => (
                <View key={i} style={{
                  flexDirection: "row", gap: 10, marginBottom: 10,
                }}>
                  <View style={{
                    width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold,
                    marginTop: 4, flexShrink: 0,
                  }} />
                  <Text style={{ fontSize: 12, color: colors.foreground, lineHeight: 18, flex: 1 }}>{upd}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </Modal>
    </ScreenContainer>
  );
}
