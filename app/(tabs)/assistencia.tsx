import {
  ScrollView, Text, View, TouchableOpacity,
  TextInput, Modal, Platform, Alert
} from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// ─── Types ───────────────────────────────────────────────
type TicketStatus = "open" | "assigned" | "in_progress" | "waiting_owner" | "resolved" | "closed";
type TicketPriority = "low" | "medium" | "high" | "urgent";
type SupplierCategory = "hydraulic" | "electrical" | "hvac" | "structure" | "finishing" | "automation" | "security" | "garden";

interface Ticket {
  id: string;
  number: number;
  title: string;
  description: string;
  category: string;
  categoryIcon: IconSymbolName;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  slaHours: number;
  slaUsed: number;
  technician?: string;
  technicianAvatar?: string;
  photos: number;
  timeline: TimelineEvent[];
}

interface TimelineEvent {
  id: string;
  date: string;
  type: "created" | "assigned" | "update" | "resolved" | "owner_action";
  title: string;
  description: string;
  author: string;
}

interface Supplier {
  id: string;
  name: string;
  category: SupplierCategory;
  categoryLabel: string;
  icon: IconSymbolName;
  rating: number;
  slaHours: number;
  nda: boolean;
  specialties: string[];
  responseRate: string;
  contact: string;
  availability: "24/7" | "business_hours" | "on_demand";
}

// ─── Demo Data ────────────────────────────────────────────
const TICKETS: Ticket[] = [
  {
    id: "t1", number: 142, title: "HVAC — Unidade do quarto master não gela",
    description: "O sistema VRF da suíte master está operando acima de 26°C mesmo com termostato em 20°C. Possível problema no módulo externo.",
    category: "Climatização", categoryIcon: "thermometer",
    status: "waiting_owner", priority: "high",
    createdAt: "27 Mai 2026", updatedAt: "29 Mai 2026",
    slaHours: 8, slaUsed: 7.2, technician: "João Silva (Carrier Gold)",
    photos: 3,
    timeline: [
      { id: "e1", date: "27 Mai, 09:14", type: "created", title: "Ticket aberto", description: "Chamado registrado pelo proprietário via app", author: "Carlos Mendonça" },
      { id: "e2", date: "27 Mai, 09:42", type: "assigned", title: "Técnico designado", description: "João Silva (Carrier Gold) acionado com SLA de 8h", author: "Sistema" },
      { id: "e3", date: "27 Mai, 14:30", type: "update", title: "Diagnóstico realizado", description: "Problema identificado no compressor da unidade externa. Necessária troca do módulo.", author: "João Silva" },
      { id: "e4", date: "29 Mai, 10:00", type: "resolved", title: "Reparo concluído", description: "Módulo substituído. Sistema operando normalmente. Aguardando aprovação do proprietário.", author: "João Silva" },
    ],
  },
  {
    id: "t2", number: 143, title: "Interruptor da sala não funciona",
    description: "Interruptor duplo da sala de estar com mau contato. Luz superior não liga.",
    category: "Elétrica", categoryIcon: "bolt.fill",
    status: "in_progress", priority: "medium",
    createdAt: "28 Mai 2026", updatedAt: "29 Mai 2026",
    slaHours: 12, slaUsed: 4.5, technician: "Carlos Bezerra Elétrica",
    photos: 1,
    timeline: [
      { id: "e1", date: "28 Mai, 16:00", type: "created", title: "Ticket aberto", description: "Registrado via app", author: "Carlos Mendonça" },
      { id: "e2", date: "28 Mai, 16:25", type: "assigned", title: "Técnico designado", description: "Carlos Bezerra acionado", author: "Sistema" },
    ],
  },
  {
    id: "t3", number: 141, title: "Revisão geral sistema hidráulico",
    description: "Manutenção preventiva anual do sistema hidráulico conforme plano de manutenção.",
    category: "Hidráulica", categoryIcon: "drop.fill",
    status: "closed", priority: "low",
    createdAt: "10 Mai 2026", updatedAt: "15 Mai 2026",
    slaHours: 48, slaUsed: 36, technician: "HidroTech Premium",
    photos: 5,
    timeline: [
      { id: "e1", date: "10 Mai", type: "created", title: "Ticket aberto", description: "Manutenção preventiva programada", author: "Sistema" },
      { id: "e2", date: "12 Mai", type: "assigned", title: "Técnico designado", description: "HidroTech Premium confirmada", author: "Sistema" },
      { id: "e3", date: "15 Mai", type: "resolved", title: "Concluído e aprovado", description: "Revisão geral realizada. Sem pendências.", author: "Carlos Mendonça" },
    ],
  },
];

const SUPPLIERS: Supplier[] = [
  {
    id: "s1", name: "Carrier Gold Partner", category: "hvac", categoryLabel: "Climatização",
    icon: "thermometer", rating: 4.9, slaHours: 4, nda: true,
    specialties: ["VRF", "Splits", "Chiller", "Diagnóstico remoto"],
    responseRate: "98%", contact: "0800-XXX-XXXX", availability: "24/7",
  },
  {
    id: "s2", name: "Siemens Certificado SP", category: "electrical", categoryLabel: "Elétrica",
    icon: "bolt.fill", rating: 4.8, slaHours: 2, nda: false,
    specialties: ["Alta tensão", "Quadros", "Automação elétrica"],
    responseRate: "96%", contact: "11-XXXX-XXXX", availability: "24/7",
  },
  {
    id: "s3", name: "HidroTech Premium", category: "hydraulic", categoryLabel: "Hidráulica",
    icon: "drop.fill", rating: 4.7, slaHours: 6, nda: true,
    specialties: ["Detecção de vazamentos", "Renovação de redes", "Piscinas"],
    responseRate: "94%", contact: "11-XXXX-XXXX", availability: "24/7",
  },
  {
    id: "s4", name: "Control4 Premium SP", category: "automation", categoryLabel: "Automação",
    icon: "cpu.fill", rating: 5.0, slaHours: 8, nda: true,
    specialties: ["Smart Home", "AV", "Segurança integrada", "Iluminação cênica"],
    responseRate: "100%", contact: "11-XXXX-XXXX", availability: "business_hours",
  },
  {
    id: "s5", name: "SecureLife Premium", category: "security", categoryLabel: "Segurança",
    icon: "shield.fill", rating: 4.9, slaHours: 1, nda: true,
    specialties: ["CCTV 8K", "Controle de acesso", "Alarme silencioso", "Monitoramento 24h"],
    responseRate: "99%", contact: "0800-XXX-XXXX", availability: "24/7",
  },
  {
    id: "s6", name: "Verde Nobre Paisagismo", category: "garden", categoryLabel: "Paisagismo",
    icon: "leaf.fill", rating: 4.6, slaHours: 24, nda: false,
    specialties: ["Jardim vertical", "Irrigação automática", "Poda especializada"],
    responseRate: "92%", contact: "11-XXXX-XXXX", availability: "on_demand",
  },
];

// ─── Status Config ────────────────────────────────────────
const TICKET_STATUS: Record<TicketStatus, { label: string; color: string; bg: string; icon: IconSymbolName }> = {
  open: { label: "Aberto", color: "#6B7280", bg: "#6B728015", icon: "circle" },
  assigned: { label: "Designado", color: "#0EA5E9", bg: "#0EA5E915", icon: "person.fill" },
  in_progress: { label: "Em Andamento", color: "#D97706", bg: "#D9770615", icon: "wrench.fill" },
  waiting_owner: { label: "Aguarda Aprovação", color: "#8B5CF6", bg: "#8B5CF615", icon: "hand.raised.fill" },
  resolved: { label: "Resolvido", color: "#059669", bg: "#05966915", icon: "checkmark.circle.fill" },
  closed: { label: "Fechado", color: "#374151", bg: "#37415115", icon: "archivebox.fill" },
};

const PRIORITY_CONFIG: Record<TicketPriority, { label: string; color: string }> = {
  low: { label: "Baixa", color: "#6B7280" },
  medium: { label: "Média", color: "#D97706" },
  high: { label: "Alta", color: "#DC2626" },
  urgent: { label: "Urgente", color: "#DC2626" },
};

const AVAILABILITY_LABEL: Record<Supplier["availability"], string> = {
  "24/7": "24/7", business_hours: "Comercial", on_demand: "Sob demanda",
};

type PanelView = "tickets" | "suppliers" | "monitoring";

export default function AssistenciaScreen() {
  const colors = useColors();
  const [activePanel, setActivePanel] = useState<PanelView>("tickets");
  const [filterStatus, setFilterStatus] = useState<TicketStatus | "all">("all");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPriority, setNewPriority] = useState<TicketPriority>("medium");

  const hap = () => { if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };

  const filteredTickets = TICKETS.filter(t =>
    filterStatus === "all" || t.status === filterStatus
  );

  const openCount = TICKETS.filter(t => !["resolved", "closed"].includes(t.status)).length;
  const avgSla = TICKETS.reduce((a, t) => a + (t.slaUsed / t.slaHours), 0) / TICKETS.length * 100;

  const PANELS: { key: PanelView; label: string; icon: IconSymbolName }[] = [
    { key: "tickets", label: "Chamados", icon: "wrench.and.screwdriver.fill" },
    { key: "suppliers", label: "Fornecedores", icon: "person.2.fill" },
    { key: "monitoring", label: "Painel 24/7", icon: "gauge.with.dots.needle.67percent" },
  ];

  const STATUS_FILTERS: { key: TicketStatus | "all"; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "open", label: "Aberto" },
    { key: "in_progress", label: "Andamento" },
    { key: "waiting_owner", label: "Aprovação" },
    { key: "closed", label: "Fechados" },
  ];

  return (
    <ScreenContainer>
      {/* ── Header ── */}
      <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 }}>
        <View className="flex-row items-center justify-between mb-3">
          <View>
            <Text style={{ fontSize: 11, color: "#0EA5E9", fontWeight: "700", letterSpacing: 1.5, textTransform: "uppercase" }}>
              Camada 02
            </Text>
            <Text style={{ fontSize: 22, fontWeight: "800", color: colors.foreground }}>Assistência Técnica</Text>
          </View>
          <TouchableOpacity
            onPress={() => { hap(); setShowNewTicket(true); }}
            style={{
              flexDirection: "row", alignItems: "center", gap: 6,
              backgroundColor: "#0EA5E9", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8,
            }}
          >
            <IconSymbol name="plus" size={14} color="#fff" />
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Chamado</Text>
          </TouchableOpacity>
        </View>

        {/* KPI strip */}
        <View className="flex-row gap-3">
          {[
            { label: "Abertos", value: `${openCount}`, color: "#DC2626", sub: "tickets ativos" },
            { label: "SLA médio", value: `${avgSla.toFixed(0)}%`, color: "#059669", sub: "dentro da meta" },
            { label: "Fornecedores", value: `${SUPPLIERS.length}`, color: "#0EA5E9", sub: "premium ativos" },
          ].map((kpi) => (
            <View key={kpi.label} style={{
              flex: 1, backgroundColor: `${kpi.color}12`, borderRadius: 12, padding: 10,
              borderWidth: 1, borderColor: `${kpi.color}25`, alignItems: "center",
            }}>
              <Text style={{ fontSize: 18, fontWeight: "800", color: kpi.color }}>{kpi.value}</Text>
              <Text style={{ fontSize: 10, fontWeight: "600", color: colors.foreground }}>{kpi.label}</Text>
              <Text style={{ fontSize: 9, color: colors.muted }}>{kpi.sub}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Panel Switcher ── */}
      <View style={{
        flexDirection: "row", marginHorizontal: 24, marginBottom: 16,
        backgroundColor: colors.surface, borderRadius: 14, padding: 4,
        borderWidth: 1, borderColor: colors.border,
      }}>
        {PANELS.map((panel) => (
          <TouchableOpacity
            key={panel.key}
            onPress={() => { hap(); setActivePanel(panel.key); }}
            style={{
              flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
              gap: 5, paddingVertical: 8, borderRadius: 10,
              backgroundColor: activePanel === panel.key ? "#0EA5E9" : "transparent",
            }}
          >
            <IconSymbol name={panel.icon} size={12} color={activePanel === panel.key ? "#fff" : colors.muted} />
            <Text style={{
              fontSize: 11, fontWeight: "700",
              color: activePanel === panel.key ? "#fff" : colors.muted,
            }}>
              {panel.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>

        {/* ══ TICKETS PANEL ══ */}
        {activePanel === "tickets" && (
          <View style={{ paddingHorizontal: 24 }}>
            {/* Status filter */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View className="flex-row gap-2">
                {STATUS_FILTERS.map((f) => (
                  <TouchableOpacity
                    key={f.key}
                    onPress={() => { hap(); setFilterStatus(f.key); }}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
                      backgroundColor: filterStatus === f.key ? "#0EA5E9" : colors.surface,
                      borderWidth: 1, borderColor: filterStatus === f.key ? "#0EA5E9" : colors.border,
                    }}
                  >
                    <Text style={{
                      fontSize: 12, fontWeight: "600",
                      color: filterStatus === f.key ? "#fff" : colors.muted,
                    }}>
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {filteredTickets.map((ticket) => {
              const statusCfg = TICKET_STATUS[ticket.status];
              const priorityCfg = PRIORITY_CONFIG[ticket.priority];
              const slaPercent = Math.min(100, (ticket.slaUsed / ticket.slaHours) * 100);
              const slaColor = slaPercent > 90 ? "#DC2626" : slaPercent > 70 ? "#D97706" : "#059669";

              return (
                <TouchableOpacity
                  key={ticket.id}
                  onPress={() => { hap(); setSelectedTicket(ticket); }}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 16, padding: 16,
                    marginBottom: 10, borderWidth: 1, borderColor: colors.border,
                    borderLeftWidth: 3, borderLeftColor: statusCfg.color,
                  }}
                  activeOpacity={0.75}
                >
                  <View className="flex-row items-start mb-2">
                    <View style={{
                      width: 38, height: 38, borderRadius: 10, marginRight: 10,
                      backgroundColor: `${statusCfg.color}18`, alignItems: "center", justifyContent: "center",
                    }}>
                      <IconSymbol name={ticket.categoryIcon} size={18} color={statusCfg.color} />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2 mb-1">
                        <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted }}>#{ticket.number}</Text>
                        <View style={{
                          backgroundColor: statusCfg.bg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
                        }}>
                          <Text style={{ fontSize: 10, fontWeight: "700", color: statusCfg.color }}>{statusCfg.label}</Text>
                        </View>
                        <View style={{
                          backgroundColor: `${priorityCfg.color}15`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
                        }}>
                          <Text style={{ fontSize: 10, fontWeight: "700", color: priorityCfg.color }}>{priorityCfg.label}</Text>
                        </View>
                      </View>
                      <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }} numberOfLines={2}>
                        {ticket.title}
                      </Text>
                    </View>
                  </View>

                  {ticket.technician && (
                    <View className="flex-row items-center gap-2 mb-2">
                      <IconSymbol name="person.fill" size={12} color={colors.muted} />
                      <Text style={{ fontSize: 11, color: colors.muted }}>{ticket.technician}</Text>
                    </View>
                  )}

                  {/* SLA Bar */}
                  <View>
                    <View className="flex-row items-center justify-between mb-1">
                      <Text style={{ fontSize: 10, color: colors.muted }}>SLA: {ticket.slaUsed}h / {ticket.slaHours}h</Text>
                      <Text style={{ fontSize: 10, fontWeight: "700", color: slaColor }}>{slaPercent.toFixed(0)}%</Text>
                    </View>
                    <View style={{ height: 4, borderRadius: 4, backgroundColor: `${slaColor}20` }}>
                      <View style={{ height: 4, borderRadius: 4, backgroundColor: slaColor, width: `${slaPercent}%` }} />
                    </View>
                  </View>

                  <View className="flex-row items-center justify-between mt-2">
                    <Text style={{ fontSize: 10, color: colors.muted }}>{ticket.category} • Aberto: {ticket.createdAt}</Text>
                    <View className="flex-row items-center gap-1">
                      {ticket.photos > 0 && (
                        <>
                          <IconSymbol name="photo.fill" size={11} color={colors.muted} />
                          <Text style={{ fontSize: 10, color: colors.muted }}>{ticket.photos}</Text>
                        </>
                      )}
                      <IconSymbol name="chevron.right" size={13} color={colors.muted} />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ══ SUPPLIERS PANEL ══ */}
        {activePanel === "suppliers" && (
          <View style={{ paddingHorizontal: 24 }}>
            <View style={{
              backgroundColor: `${colors.primary}10`, borderRadius: 14, padding: 14,
              borderWidth: 1, borderColor: `${colors.primary}25`, marginBottom: 16,
              flexDirection: "row", alignItems: "center", gap: 10,
            }}>
              <IconSymbol name="shield.fill" size={16} color={colors.primary} />
              <Text style={{ flex: 1, fontSize: 12, color: colors.foreground }}>
                Fornecedores premium com protocolos de discrição. Parceiros com NDA assinam acordo de confidencialidade antes de cada visita.
              </Text>
            </View>

            {SUPPLIERS.map((supplier) => (
              <TouchableOpacity
                key={supplier.id}
                onPress={() => { hap(); setSelectedSupplier(supplier); }}
                style={{
                  backgroundColor: colors.surface, borderRadius: 16, padding: 16,
                  marginBottom: 10, borderWidth: 1, borderColor: colors.border,
                }}
                activeOpacity={0.75}
              >
                <View className="flex-row items-start mb-3">
                  <View style={{
                    width: 44, height: 44, borderRadius: 12, marginRight: 12,
                    backgroundColor: `${colors.primary}15`, alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name={supplier.icon} size={21} color={colors.primary} />
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 mb-1">
                      <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, flex: 1 }}>
                        {supplier.name}
                      </Text>
                      {supplier.nda && (
                        <View style={{
                          backgroundColor: `${colors.gold}20`, paddingHorizontal: 6,
                          paddingVertical: 2, borderRadius: 6,
                        }}>
                          <Text style={{ fontSize: 9, fontWeight: "700", color: colors.gold }}>NDA</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ fontSize: 12, color: colors.muted }}>{supplier.categoryLabel}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <View className="flex-row items-center gap-1">
                      <IconSymbol name="star.fill" size={12} color={colors.gold} />
                      <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground }}>{supplier.rating}</Text>
                    </View>
                    <Text style={{ fontSize: 10, color: "#059669", marginTop: 2 }}>{supplier.responseRate}</Text>
                  </View>
                </View>

                <View className="flex-row gap-3 mb-2">
                  <View style={{
                    flex: 1, backgroundColor: `${colors.primary}08`, borderRadius: 8, padding: 8, alignItems: "center",
                  }}>
                    <Text style={{ fontSize: 14, fontWeight: "700", color: colors.primary }}>
                      {supplier.slaHours}h
                    </Text>
                    <Text style={{ fontSize: 10, color: colors.muted }}>SLA</Text>
                  </View>
                  <View style={{
                    flex: 1, backgroundColor: `${colors.primary}08`, borderRadius: 8, padding: 8, alignItems: "center",
                  }}>
                    <Text style={{ fontSize: 12, fontWeight: "700", color: colors.primary }}>
                      {AVAILABILITY_LABEL[supplier.availability]}
                    </Text>
                    <Text style={{ fontSize: 10, color: colors.muted }}>Disponível</Text>
                  </View>
                  <View style={{
                    flex: 2, backgroundColor: `${colors.primary}08`, borderRadius: 8, padding: 8,
                  }}>
                    <Text style={{ fontSize: 10, color: colors.muted, marginBottom: 2 }}>Especialidades</Text>
                    <Text style={{ fontSize: 11, color: colors.foreground }} numberOfLines={2}>
                      {supplier.specialties.slice(0, 2).join(", ")}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ══ 24/7 MONITORING PANEL ══ */}
        {activePanel === "monitoring" && (
          <View style={{ paddingHorizontal: 24 }}>
            {/* Live status badge */}
            <View style={{
              flexDirection: "row", alignItems: "center", justifyContent: "center",
              backgroundColor: "#05966915", borderRadius: 14, padding: 14, marginBottom: 16,
              borderWidth: 1, borderColor: "#05966930",
            }}>
              <View style={{
                width: 8, height: 8, borderRadius: 4, backgroundColor: "#059669", marginRight: 8,
              }} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: "#059669" }}>
                Monitoramento ativo • Última verificação: agora
              </Text>
            </View>

            {/* System health cards */}
            {[
              { label: "HVAC — VRF Principal", status: "alert", value: "Ticket #142 aberto", icon: "thermometer" as IconSymbolName, color: "#D97706" },
              { label: "Elétrica Principal", status: "ok", value: "Operando normalmente", icon: "bolt.fill" as IconSymbolName, color: "#059669" },
              { label: "Hidráulica", status: "ok", value: "Pressão 3.2 bar (normal)", icon: "drop.fill" as IconSymbolName, color: "#059669" },
              { label: "Sistema de Segurança", status: "ok", value: "42 sensores ativos", icon: "shield.fill" as IconSymbolName, color: "#059669" },
              { label: "Automação Residencial", status: "ok", value: "Control4 online", icon: "cpu.fill" as IconSymbolName, color: "#059669" },
              { label: "Gerador de Emergência", status: "ok", value: "Nível de combustível: 87%", icon: "bolt.badge.checkmark.fill" as IconSymbolName, color: "#059669" },
            ].map((item, i) => (
              <View key={i} style={{
                flexDirection: "row", alignItems: "center",
                backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 8,
                borderWidth: 1, borderColor: colors.border,
                borderLeftWidth: 3, borderLeftColor: item.color,
              }}>
                <View style={{
                  width: 38, height: 38, borderRadius: 19, marginRight: 12,
                  backgroundColor: `${item.color}18`, alignItems: "center", justifyContent: "center",
                }}>
                  <IconSymbol name={item.icon} size={18} color={item.color} />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{item.label}</Text>
                  <Text style={{ fontSize: 12, color: item.color, marginTop: 1 }}>{item.value}</Text>
                </View>
                <View style={{
                  width: 10, height: 10, borderRadius: 5,
                  backgroundColor: item.status === "ok" ? "#059669" : "#D97706",
                }} />
              </View>
            ))}

            {/* Emergency contact */}
            <TouchableOpacity
              onPress={() => { hap(); Alert.alert("Suporte 24/7", "Conectando com nossa equipe de plantão..."); }}
              style={{
                flexDirection: "row", alignItems: "center", justifyContent: "center",
                backgroundColor: colors.error, borderRadius: 14, padding: 16, marginTop: 8, gap: 10,
              }}
            >
              <IconSymbol name="phone.fill" size={20} color="#fff" />
              <View>
                <Text style={{ fontSize: 15, fontWeight: "800", color: "#fff" }}>Acionamento de Emergência</Text>
                <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.8)" }}>Resposta garantida em até 30 minutos</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ── Ticket Detail Modal ── */}
      <Modal visible={!!selectedTicket} transparent animationType="slide" onRequestClose={() => setSelectedTicket(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28,
            padding: 24, maxHeight: "90%",
          }}>
            {selectedTicket && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View className="flex-row items-center justify-between mb-4">
                  <View>
                    <Text style={{ fontSize: 12, color: colors.muted }}>Ticket #{selectedTicket.number}</Text>
                    <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground, flex: 1 }}>
                      {selectedTicket.title}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedTicket(null)} style={{
                    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name="xmark" size={16} color={colors.muted} />
                  </TouchableOpacity>
                </View>

                <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 16, lineHeight: 18 }}>
                  {selectedTicket.description}
                </Text>

                {/* Timeline */}
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
                  Histórico do Chamado
                </Text>
                {selectedTicket.timeline.map((event, idx) => {
                  const eventColor = event.type === "resolved" ? "#059669" :
                    event.type === "owner_action" ? "#8B5CF6" :
                    event.type === "assigned" ? "#0EA5E9" : colors.primary;
                  return (
                    <View key={event.id} style={{ flexDirection: "row", marginBottom: 0 }}>
                      <View style={{ alignItems: "center", width: 32, marginRight: 12 }}>
                        <View style={{
                          width: 28, height: 28, borderRadius: 14,
                          backgroundColor: `${eventColor}20`, alignItems: "center", justifyContent: "center",
                          borderWidth: 2, borderColor: eventColor,
                        }}>
                          <IconSymbol
                            name={event.type === "resolved" ? "checkmark" : event.type === "assigned" ? "person.fill" : "pencil"}
                            size={12} color={eventColor}
                          />
                        </View>
                        {idx < selectedTicket.timeline.length - 1 && (
                          <View style={{ width: 1, flex: 1, minHeight: 16, backgroundColor: colors.border, marginTop: 2 }} />
                        )}
                      </View>
                      <View style={{ flex: 1, paddingBottom: 14 }}>
                        <Text style={{ fontSize: 12, fontWeight: "700", color: colors.foreground }}>{event.title}</Text>
                        <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>{event.description}</Text>
                        <Text style={{ fontSize: 10, color: colors.muted, marginTop: 2 }}>{event.date} • {event.author}</Text>
                      </View>
                    </View>
                  );
                })}

                {selectedTicket.status === "waiting_owner" && (
                  <View className="flex-row gap-3 mt-4">
                    <TouchableOpacity style={{
                      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                      gap: 6, backgroundColor: "#059669", borderRadius: 12, paddingVertical: 13,
                    }}>
                      <IconSymbol name="checkmark.circle.fill" size={16} color="#fff" />
                      <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Aprovar & Fechar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{
                      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                      gap: 6, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 13,
                      borderWidth: 1, borderColor: colors.border,
                    }}>
                      <IconSymbol name="arrow.circlepath" size={14} color={colors.primary} />
                      <Text style={{ fontSize: 13, fontWeight: "700", color: colors.primary }}>Reabrir</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Supplier Detail Modal ── */}
      <Modal visible={!!selectedSupplier} transparent animationType="slide" onRequestClose={() => setSelectedSupplier(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24,
          }}>
            {selectedSupplier && (
              <>
                <View className="flex-row items-start justify-between mb-4">
                  <View className="flex-1">
                    <Text style={{ fontSize: 19, fontWeight: "800", color: colors.foreground }}>{selectedSupplier.name}</Text>
                    <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>{selectedSupplier.categoryLabel}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedSupplier(null)} style={{
                    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name="xmark" size={16} color={colors.muted} />
                  </TouchableOpacity>
                </View>

                <View className="flex-row gap-3 mb-4">
                  {[
                    { label: "Avaliação", value: `${selectedSupplier.rating} ★`, color: colors.gold },
                    { label: "SLA", value: `${selectedSupplier.slaHours}h`, color: "#0EA5E9" },
                    { label: "Resp.", value: selectedSupplier.responseRate, color: "#059669" },
                    { label: "Disponib.", value: AVAILABILITY_LABEL[selectedSupplier.availability], color: colors.primary },
                  ].map((item) => (
                    <View key={item.label} style={{
                      flex: 1, backgroundColor: `${item.color}12`, borderRadius: 10,
                      padding: 8, alignItems: "center",
                    }}>
                      <Text style={{ fontSize: 12, fontWeight: "800", color: item.color }}>{item.value}</Text>
                      <Text style={{ fontSize: 9, color: colors.muted }}>{item.label}</Text>
                    </View>
                  ))}
                </View>

                <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>
                  Especialidades
                </Text>
                <View className="flex-row flex-wrap gap-2 mb-4">
                  {selectedSupplier.specialties.map((sp) => (
                    <View key={sp} style={{
                      backgroundColor: colors.surface, paddingHorizontal: 10, paddingVertical: 5,
                      borderRadius: 20, borderWidth: 1, borderColor: colors.border,
                    }}>
                      <Text style={{ fontSize: 12, color: colors.foreground }}>{sp}</Text>
                    </View>
                  ))}
                </View>

                {selectedSupplier.nda && (
                  <View style={{
                    backgroundColor: `${colors.gold}12`, borderRadius: 12, padding: 12, marginBottom: 16,
                    flexDirection: "row", alignItems: "center", gap: 8,
                  }}>
                    <IconSymbol name="lock.fill" size={14} color={colors.gold} />
                    <Text style={{ flex: 1, fontSize: 12, color: colors.foreground }}>
                      Este fornecedor opera sob NDA. Visitas são realizadas com protocolo de discrição.
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  onPress={() => { hap(); setSelectedSupplier(null); setShowNewTicket(true); }}
                  style={{
                    flexDirection: "row", alignItems: "center", justifyContent: "center",
                    gap: 8, backgroundColor: "#0EA5E9", borderRadius: 12, paddingVertical: 14,
                  }}
                >
                  <IconSymbol name="plus.circle.fill" size={16} color="#fff" />
                  <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Abrir Chamado com este Fornecedor</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ── New Ticket Modal ── */}
      <Modal visible={showNewTicket} transparent animationType="slide" onRequestClose={() => setShowNewTicket(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24,
          }}>
            <View className="flex-row items-center justify-between mb-5">
              <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground }}>Novo Chamado</Text>
              <TouchableOpacity onPress={() => setShowNewTicket(false)} style={{
                width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                alignItems: "center", justifyContent: "center",
              }}>
                <IconSymbol name="xmark" size={16} color={colors.muted} />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>
              Título
            </Text>
            <TextInput
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="Descreva o problema brevemente..."
              placeholderTextColor={colors.muted}
              style={{
                backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1,
                borderColor: colors.border, padding: 12, fontSize: 14, color: colors.foreground, marginBottom: 14,
              }}
            />

            <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>
              Descrição detalhada
            </Text>
            <TextInput
              value={newDesc}
              onChangeText={setNewDesc}
              placeholder="Forneça mais detalhes sobre o problema..."
              placeholderTextColor={colors.muted}
              multiline numberOfLines={3}
              style={{
                backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1,
                borderColor: colors.border, padding: 12, fontSize: 14, color: colors.foreground, marginBottom: 14,
                textAlignVertical: "top",
              }}
            />

            <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>
              Prioridade
            </Text>
            <View className="flex-row gap-2 mb-5">
              {(["low", "medium", "high", "urgent"] as TicketPriority[]).map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => { hap(); setNewPriority(p); }}
                  style={{
                    flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: "center",
                    backgroundColor: newPriority === p ? PRIORITY_CONFIG[p].color : colors.surface,
                    borderWidth: 1, borderColor: newPriority === p ? PRIORITY_CONFIG[p].color : colors.border,
                  }}
                >
                  <Text style={{
                    fontSize: 11, fontWeight: "700",
                    color: newPriority === p ? "#fff" : PRIORITY_CONFIG[p].color,
                  }}>
                    {PRIORITY_CONFIG[p].label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={() => {
                hap();
                if (!newTitle.trim()) { Alert.alert("Título obrigatório"); return; }
                setShowNewTicket(false);
                setNewTitle(""); setNewDesc("");
                Alert.alert("Chamado aberto!", "Nossa equipe foi notificada e você receberá atualizações em tempo real.");
              }}
              style={{
                flexDirection: "row", alignItems: "center", justifyContent: "center",
                gap: 8, backgroundColor: "#0EA5E9", borderRadius: 12, paddingVertical: 14,
              }}
            >
              <IconSymbol name="paperplane.fill" size={16} color="#fff" />
              <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Enviar Chamado</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
