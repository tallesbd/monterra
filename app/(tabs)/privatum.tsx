/**
 * Monterra Privatum — Layer 03
 * Concierge Residencial: Agenda de Serviços, Governança e Hospitalidade
 */
import {
  ScrollView, Text, View, TouchableOpacity,
  Modal, RefreshControl, Switch,
} from "react-native";
import { useState, useCallback } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// ─── Types ───────────────────────────────────────────────
type ServiceStatus = "confirmed" | "pending" | "completed" | "cancelled";
type ChecklistStatus = "done" | "pending" | "overdue";

interface ServiceAppointment {
  id: string;
  title: string;
  category: string;
  provider: string;
  date: string;
  time: string;
  status: ServiceStatus;
  icon: IconSymbolName;
  price?: string;
  notes?: string;
  recurring?: string;
}

interface ChecklistItem {
  id: string;
  zone: string;
  task: string;
  frequency: string;
  status: ChecklistStatus;
  lastDone?: string;
  responsible: string;
  icon: IconSymbolName;
  priority: "high" | "medium" | "low";
}

interface HospitalityRequest {
  id: string;
  title: string;
  type: "arrival" | "departure" | "event" | "stay";
  date: string;
  guests?: number;
  status: ServiceStatus;
  icon: IconSymbolName;
  instructions?: string;
  conciergeNote?: string;
}

interface RoutineRule {
  id: string;
  label: string;
  enabled: boolean;
  icon: IconSymbolName;
  description: string;
}

// ─── Demo Data ────────────────────────────────────────────
const SERVICES: ServiceAppointment[] = [
  {
    id: "sv1", title: "Limpeza técnica profunda — Imóvel completo",
    category: "Limpeza", provider: "Clean Prestige SP", date: "Amanhã", time: "09:00",
    status: "confirmed", icon: "sparkles",
    price: "R$ 2.800", recurring: "Quinzenal",
  },
  {
    id: "sv2", title: "Jardinagem e paisagismo — Áreas externas",
    category: "Paisagismo", provider: "Verde Nobre Jardins", date: "Quinta, 05 Jun", time: "08:00",
    status: "confirmed", icon: "leaf.fill",
    price: "R$ 1.200", recurring: "Semanal",
  },
  {
    id: "sv3", title: "Chef em domicílio — Jantar para 12 pessoas",
    category: "Gastronomia", provider: "Chef Paulo Salave'a", date: "Sábado, 07 Jun", time: "19:30",
    status: "pending", icon: "fork.knife",
    price: "R$ 4.500",
    notes: "Cardápio: Mediterrâneo premium. Alergias: confirmadas sem glúten para 2 convidados.",
  },
  {
    id: "sv4", title: "Massagem terapêutica — Casal",
    category: "Bem-Estar", provider: "Vitale Spa Services", date: "Dom, 08 Jun", time: "11:00",
    status: "confirmed", icon: "heart.fill",
    price: "R$ 1.800", recurring: "Mensal",
  },
  {
    id: "sv5", title: "Polimento e enceramento — Carros da frota",
    category: "Automóveis", provider: "DetailPro Prestige", date: "Seg, 09 Jun", time: "10:00",
    status: "pending", icon: "car.fill", price: "R$ 960",
  },
  {
    id: "sv6", title: "Segurança patrimonial — Evento privado",
    category: "Segurança", provider: "Guardião Residencial", date: "06 Jun", time: "18:00",
    status: "completed", icon: "shield.fill",
    price: "R$ 3.200", notes: "Serviço concluído com êxito. Relatório enviado.",
  },
];

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: "c1", zone: "Piscina e Spa", task: "Verificar pH e nível de cloro",
    frequency: "Diário", status: "overdue", lastDone: "Há 2 dias",
    responsible: "Zelador", icon: "drop.fill", priority: "high",
  },
  {
    id: "c2", zone: "Sistemas Elétricos", task: "Checar quadros e disjuntores",
    frequency: "Semanal", status: "done", lastDone: "Hoje, 07:30",
    responsible: "Zelador", icon: "bolt.fill", priority: "medium",
  },
  {
    id: "c3", zone: "Áreas Externas", task: "Limpeza de calhas e ralos",
    frequency: "Quinzenal", status: "pending",
    responsible: "Equipe de limpeza", icon: "drop.circle.fill", priority: "medium",
  },
  {
    id: "c4", zone: "Climatização", task: "Limpeza de filtros das unidades internas",
    frequency: "Mensal", status: "pending",
    responsible: "Técnico credenciado", icon: "thermometer", priority: "high",
  },
  {
    id: "c5", zone: "Segurança", task: "Testar alarmes e sensores de presença",
    frequency: "Semanal", status: "done", lastDone: "Ontem, 09:15",
    responsible: "Segurança residente", icon: "shield.fill", priority: "high",
  },
  {
    id: "c6", zone: "Garagem", task: "Lubrificar portões e mecanismos",
    frequency: "Mensal", status: "pending",
    responsible: "Zelador", icon: "car.fill", priority: "low",
  },
];

const HOSPITALITY: HospitalityRequest[] = [
  {
    id: "h1", title: "Chegada proprietário + família",
    type: "arrival", date: "Hoje, 17:00", guests: 4, status: "confirmed",
    icon: "house.fill",
    instructions: "Flores frescas no hall. Geladeira abastecida. Camas preparadas com roupa premium.",
    conciergeNote: "Gerente Renata presente para recepção.",
  },
  {
    id: "h2", title: "Evento — Almoço de negócios",
    type: "event", date: "Sábado, 07 Jun", guests: 12, status: "confirmed",
    icon: "fork.knife",
    instructions: "Sala de jantar configurada para 12 pax. Chef confirmado 19h30.",
    conciergeNote: "Vinho selecionado da adega. Sommelier disponível.",
  },
  {
    id: "h3", title: "Hóspedes VIP — Suite master",
    type: "stay", date: "10–14 Jun", guests: 2, status: "pending",
    icon: "bed.double.fill",
    instructions: "Suite preparada com amenidades premium. Transfer do aeroporto agendado.",
  },
  {
    id: "h4", title: "Saída — Viagem internacional",
    type: "departure", date: "16 Jun, 06:00", guests: 4, status: "pending",
    icon: "airplane",
    instructions: "Imóvel em modo ausência. Checklist pré-viagem pendente.",
  },
];

const ROUTINES: RoutineRule[] = [
  { id: "r1", label: "Modo Chegada automático", icon: "house.fill", enabled: true, description: "Ativa luzes, temperatura e música ao detectar chegada" },
  { id: "r2", label: "Modo Noite às 23h", icon: "moon.fill", enabled: true, description: "Apaga luzes externas, ativa câmeras, silencia interfone" },
  { id: "r3", label: "Relatório diário às 08h", icon: "doc.text.fill", enabled: true, description: "Envia resumo de ocorrências e agenda do dia via WhatsApp" },
  { id: "r4", label: "Abastecimento auto — Frigobar", icon: "refrigerator.fill", enabled: false, description: "Reposição semanal das preferências cadastradas" },
  { id: "r5", label: "Alerta clima extremo", icon: "cloud.bolt.fill", enabled: true, description: "Notifica e fecha janelas/persianas automaticamente" },
];

type ActiveSection = "agenda" | "governanca" | "hospitalidade";

// ─── Helpers ──────────────────────────────────────────────
function serviceStatusColor(s: ServiceStatus, colors: ReturnType<typeof useColors>) {
  if (s === "confirmed") return colors.success;
  if (s === "pending") return colors.gold;
  if (s === "completed") return colors.muted;
  return colors.error;
}

function serviceStatusLabel(s: ServiceStatus) {
  const m: Record<ServiceStatus, string> = {
    confirmed: "CONFIRMADO", pending: "PENDENTE", completed: "CONCLUÍDO", cancelled: "CANCELADO",
  };
  return m[s];
}

function checkStatusColor(s: ChecklistStatus, colors: ReturnType<typeof useColors>) {
  if (s === "done") return colors.success;
  if (s === "overdue") return colors.error;
  return colors.gold;
}

// ─── Main Screen ──────────────────────────────────────────
export default function PrivatumScreen() {
  const colors = useColors();
  const [section, setSection] = useState<ActiveSection>("agenda");
  const [selectedSvc, setSelectedSvc] = useState<ServiceAppointment | null>(null);
  const [routines, setRoutines] = useState(ROUTINES);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1200));
    setRefreshing(false);
  }, []);

  const confirmCount = SERVICES.filter(s => s.status === "confirmed").length;
  const pendingCount = SERVICES.filter(s => s.status === "pending").length;
  const overdueChecks = CHECKLIST_ITEMS.filter(c => c.status === "overdue").length;
  const upcomingHosp = HOSPITALITY.filter(h => h.status !== "cancelled").length;

  const tabs: { key: ActiveSection; label: string; icon: IconSymbolName }[] = [
    { key: "agenda", label: "Agenda", icon: "calendar" },
    { key: "governanca", label: "Governança", icon: "checkmark.circle.fill" },
    { key: "hospitalidade", label: "Hospitalidade", icon: "house.fill" },
  ];

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.earth} />}
      >
        {/* ── Header ── */}
        <View style={{ padding: 20, paddingTop: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{
              width: 36, height: 36, borderRadius: 10,
              backgroundColor: `${colors.earth}18`, alignItems: "center", justifyContent: "center", marginRight: 10,
            }}>
              <IconSymbol name="star.fill" size={18} color={colors.earth} />
            </View>
            <View>
              <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground, letterSpacing: -0.3 }}>
                Monterra Privatum
              </Text>
              <Text style={{ fontSize: 11, color: colors.muted, letterSpacing: 0.8, textTransform: "uppercase" }}>
                Concierge Residencial · Gestão de Vida
              </Text>
            </View>
          </View>
        </View>

        {/* ── KPI Strip ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingBottom: 4 }}>
          {[
            { label: "Confirmados", value: confirmCount.toString(), color: colors.success, icon: "checkmark.circle.fill" as IconSymbolName },
            { label: "Pendentes", value: pendingCount.toString(), color: colors.gold, icon: "clock.fill" as IconSymbolName },
            { label: "Check Atrasos", value: overdueChecks.toString(), color: colors.error, icon: "exclamationmark.circle.fill" as IconSymbolName },
            { label: "Hospitalidade", value: upcomingHosp.toString(), color: colors.earth, icon: "house.fill" as IconSymbolName },
          ].map((kpi, i) => (
            <View key={i} style={{
              backgroundColor: colors.surface, borderRadius: 14, padding: 14, minWidth: 100,
              borderTopWidth: 3, borderTopColor: kpi.color,
              shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
            }}>
              <IconSymbol name={kpi.icon} size={18} color={kpi.color} />
              <Text style={{ fontSize: 18, fontWeight: "800", color: kpi.color, marginTop: 6 }}>{kpi.value}</Text>
              <Text style={{ fontSize: 10, color: colors.muted, marginTop: 2 }}>{kpi.label}</Text>
            </View>
          ))}
        </ScrollView>

        {/* ── Tabs ── */}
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
              <IconSymbol name={t.icon} size={13} color={section === t.key ? colors.earth : colors.muted} />
              <Text style={{
                fontSize: 11, fontWeight: "700",
                color: section === t.key ? colors.earth : colors.muted,
              }}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ══ SECTION: AGENDA ══ */}
        {section === "agenda" && (
          <View style={{ paddingHorizontal: 20 }}>
            {/* New Service CTA */}
            <TouchableOpacity
              style={{
                backgroundColor: `${colors.earth}15`, borderRadius: 14, padding: 16,
                borderWidth: 1.5, borderColor: `${colors.earth}30`, borderStyle: "dashed",
                alignItems: "center", marginBottom: 16, flexDirection: "row", justifyContent: "center", gap: 8,
              }}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <IconSymbol name="plus.circle.fill" size={22} color={colors.earth} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.earth }}>
                Solicitar Novo Serviço
              </Text>
            </TouchableOpacity>

            {SERVICES.map(svc => {
              const sc = serviceStatusColor(svc.status, colors);
              return (
                <TouchableOpacity
                  key={svc.id}
                  onPress={() => { setSelectedSvc(svc); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12,
                    borderLeftWidth: 3, borderLeftColor: sc,
                    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                    <View style={{
                      width: 42, height: 42, borderRadius: 10,
                      backgroundColor: `${sc}15`, alignItems: "center", justifyContent: "center", marginRight: 12,
                    }}>
                      <IconSymbol name={svc.icon} size={20} color={sc} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground }} numberOfLines={1}>
                        {svc.title}
                      </Text>
                      <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                        {svc.provider}
                      </Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
                        <IconSymbol name="calendar" size={11} color={colors.muted} />
                        <Text style={{ fontSize: 11, color: colors.muted }}>{svc.date} · {svc.time}</Text>
                        {svc.recurring && (
                          <>
                            <IconSymbol name="arrow.clockwise" size={11} color={colors.accent} />
                            <Text style={{ fontSize: 10, color: colors.accent }}>{svc.recurring}</Text>
                          </>
                        )}
                      </View>
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 6 }}>
                      <View style={{ backgroundColor: `${sc}18`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                        <Text style={{ fontSize: 9, fontWeight: "800", color: sc }}>{serviceStatusLabel(svc.status)}</Text>
                      </View>
                      {svc.price && (
                        <Text style={{ fontSize: 12, fontWeight: "700", color: colors.earth }}>{svc.price}</Text>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ══ SECTION: GOVERNANÇA ══ */}
        {section === "governanca" && (
          <View style={{ paddingHorizontal: 20 }}>
            {/* Checklist */}
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Rotinas e Checklists do Imóvel
            </Text>
            {CHECKLIST_ITEMS.map(c => {
              const sc = checkStatusColor(c.status, colors);
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 10,
                    flexDirection: "row", alignItems: "center",
                    borderLeftWidth: 3, borderLeftColor: sc,
                    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
                  }}
                >
                  <View style={{
                    width: 36, height: 36, borderRadius: 8,
                    backgroundColor: `${sc}15`, alignItems: "center", justifyContent: "center", marginRight: 12,
                  }}>
                    <IconSymbol name={c.icon} size={17} color={sc} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{c.task}</Text>
                    <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                      {c.zone} · {c.frequency}
                    </Text>
                    {c.lastDone && (
                      <Text style={{ fontSize: 10, color: c.status === "done" ? colors.success : colors.error, marginTop: 1 }}>
                        {c.status === "done" ? "✓ " : "⚠ "}{c.lastDone}
                      </Text>
                    )}
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <View style={{ backgroundColor: `${sc}15`, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 }}>
                      <Text style={{ fontSize: 9, fontWeight: "700", color: sc }}>
                        {c.status === "done" ? "OK" : c.status === "overdue" ? "ATRASADO" : "PENDENTE"}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 9, color: colors.muted }}>{c.responsible}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Automation Routines */}
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginTop: 8, marginBottom: 12 }}>
              Automações da Residência
            </Text>
            {routines.map(r => (
              <View key={r.id} style={{
                backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 10,
                flexDirection: "row", alignItems: "center",
                shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
              }}>
                <View style={{
                  width: 36, height: 36, borderRadius: 8,
                  backgroundColor: `${r.enabled ? colors.accent : colors.muted}18`,
                  alignItems: "center", justifyContent: "center", marginRight: 12,
                }}>
                  <IconSymbol name={r.icon} size={17} color={r.enabled ? colors.accent : colors.muted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{r.label}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>{r.description}</Text>
                </View>
                <Switch
                  value={r.enabled}
                  onValueChange={(v) => {
                    Haptics.selectionAsync();
                    setRoutines(prev => prev.map(p => p.id === r.id ? { ...p, enabled: v } : p));
                  }}
                  trackColor={{ false: colors.border, true: `${colors.accent}80` }}
                  thumbColor={r.enabled ? colors.accent : colors.muted}
                />
              </View>
            ))}
          </View>
        )}

        {/* ══ SECTION: HOSPITALIDADE ══ */}
        {section === "hospitalidade" && (
          <View style={{ paddingHorizontal: 20 }}>
            {/* Concierge Banner */}
            <View style={{
              backgroundColor: `${colors.earth}12`, borderRadius: 16, padding: 16, marginBottom: 16,
              borderWidth: 1, borderColor: `${colors.earth}30`,
            }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <View style={{
                  width: 40, height: 40, borderRadius: 20, backgroundColor: `${colors.earth}25`,
                  alignItems: "center", justifyContent: "center",
                }}>
                  <Text style={{ fontSize: 18 }}>👤</Text>
                </View>
                <View>
                  <Text style={{ fontSize: 14, fontWeight: "800", color: colors.foreground }}>Renata Cavalcanti</Text>
                  <Text style={{ fontSize: 12, color: colors.earth }}>Gerente Dedicado · Monterra</Text>
                </View>
                <TouchableOpacity
                  style={{ marginLeft: "auto", backgroundColor: colors.earth, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
                >
                  <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Contatar</Text>
                </TouchableOpacity>
              </View>
              <Text style={{ fontSize: 12, color: colors.muted }}>
                Disponível 24/7 · Resposta garantida em 15 minutos
              </Text>
            </View>

            {HOSPITALITY.map(h => {
              const sc = serviceStatusColor(h.status, colors);
              return (
                <TouchableOpacity
                  key={h.id}
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12,
                    borderLeftWidth: 3, borderLeftColor: sc,
                    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                    <View style={{
                      width: 42, height: 42, borderRadius: 10,
                      backgroundColor: `${sc}15`, alignItems: "center", justifyContent: "center", marginRight: 12,
                    }}>
                      <IconSymbol name={h.icon} size={20} color={sc} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>{h.title}</Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
                        <IconSymbol name="calendar" size={11} color={colors.muted} />
                        <Text style={{ fontSize: 12, color: colors.muted }}>{h.date}</Text>
                        {h.guests && (
                          <>
                            <IconSymbol name="person.2.fill" size={11} color={colors.muted} />
                            <Text style={{ fontSize: 11, color: colors.muted }}>{h.guests} hóspedes</Text>
                          </>
                        )}
                      </View>
                      {h.instructions && (
                        <Text style={{ fontSize: 11, color: colors.foreground, marginTop: 6, lineHeight: 16 }}>
                          {h.instructions}
                        </Text>
                      )}
                      {h.conciergeNote && (
                        <View style={{
                          backgroundColor: `${colors.earth}12`, borderRadius: 8, padding: 8, marginTop: 8,
                          borderLeftWidth: 2, borderLeftColor: colors.earth,
                        }}>
                          <Text style={{ fontSize: 11, color: colors.earth, fontStyle: "italic" }}>
                            📋 {h.conciergeNote}
                          </Text>
                        </View>
                      )}
                    </View>
                    <View style={{ backgroundColor: `${sc}18`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginLeft: 8 }}>
                      <Text style={{ fontSize: 9, fontWeight: "800", color: sc }}>{serviceStatusLabel(h.status)}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* New Hospitality Request */}
            <TouchableOpacity
              style={{
                backgroundColor: `${colors.earth}10`, borderRadius: 14, padding: 16,
                borderWidth: 1.5, borderColor: `${colors.earth}25`, borderStyle: "dashed",
                alignItems: "center", marginTop: 4, flexDirection: "row", justifyContent: "center", gap: 8,
              }}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <IconSymbol name="plus.circle.fill" size={22} color={colors.earth} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.earth }}>
                Nova Solicitação de Hospitalidade
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Service Detail Modal */}
      <Modal
        visible={selectedSvc !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedSvc(null)}
      >
        {selectedSvc && (
          <View style={{ flex: 1, backgroundColor: colors.background }}>
            <View style={{
              flexDirection: "row", alignItems: "center", justifyContent: "space-between",
              padding: 20, borderBottomWidth: 1, borderBottomColor: colors.border,
            }}>
              <Text style={{ fontSize: 17, fontWeight: "800", color: colors.foreground }}>
                Detalhe do Serviço
              </Text>
              <TouchableOpacity onPress={() => setSelectedSvc(null)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ padding: 20 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
                {selectedSvc.title}
              </Text>
              {[
                ["Categoria", selectedSvc.category],
                ["Prestador", selectedSvc.provider],
                ["Data", selectedSvc.date],
                ["Horário", selectedSvc.time],
                ...(selectedSvc.price ? [["Valor", selectedSvc.price]] : []),
                ...(selectedSvc.recurring ? [["Recorrência", selectedSvc.recurring]] : []),
              ].map(([k, v]) => (
                <View key={k} style={{
                  flexDirection: "row", justifyContent: "space-between",
                  paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border,
                }}>
                  <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>{k}</Text>
                  <Text style={{ fontSize: 13, color: colors.foreground, fontWeight: "700" }}>{v}</Text>
                </View>
              ))}
              {selectedSvc.notes && (
                <View style={{ backgroundColor: `${colors.earth}12`, borderRadius: 12, padding: 14, marginTop: 16 }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: colors.earth, marginBottom: 4 }}>Observações</Text>
                  <Text style={{ fontSize: 13, color: colors.foreground, lineHeight: 20 }}>{selectedSvc.notes}</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </Modal>
    </ScreenContainer>
  );
}
