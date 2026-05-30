/**
 * Monterra Codex — Layer 01
 * Manual Vivo: Garantias, Calendário Preventivo e Dossiê Técnico
 */
import {
  ScrollView, Text, View, TouchableOpacity,
  TextInput, Modal, Platform, RefreshControl, Animated,
} from "react-native";
import { useState, useRef, useCallback } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// ─── Types ───────────────────────────────────────────────
type WarrantyStatus = "active" | "expiring" | "expired";
type MaintenanceStatus = "scheduled" | "overdue" | "completed";
type DocType = "warranty" | "manual" | "certificate" | "report" | "asbuilt";

interface Warranty {
  id: string;
  system: string;
  component: string;
  supplier: string;
  startDate: string;
  endDate: string;
  status: WarrantyStatus;
  daysLeft: number;
  icon: IconSymbolName;
  coverage: string;
  nda: boolean;
  value: string;
}

interface Maintenance {
  id: string;
  title: string;
  category: string;
  date: string;
  daysFromNow: number;
  status: MaintenanceStatus;
  icon: IconSymbolName;
  technician?: string;
  notes?: string;
  cost?: string;
  frequency: string;
}

interface TechDoc {
  id: string;
  title: string;
  type: DocType;
  date: string;
  size: string;
  icon: IconSymbolName;
  system: string;
  confidential: boolean;
}

// ─── Demo Data ────────────────────────────────────────────
const WARRANTIES: Warranty[] = [
  {
    id: "w1", system: "Impermeabilização", component: "Cobertura e terraços",
    supplier: "HidroTech Premium", startDate: "Jun 2023", endDate: "Jun 2026",
    status: "expiring", daysLeft: 12, icon: "drop.fill",
    coverage: "Infiltração total, reparos emergenciais 24/7", nda: true,
    value: "R$ 48.000",
  },
  {
    id: "w2", system: "Climatização", component: "Sistema VRF completo",
    supplier: "Carrier Gold Partner", startDate: "Jan 2024", endDate: "Jan 2029",
    status: "active", daysLeft: 975, icon: "thermometer",
    coverage: "Peças e mão-de-obra, manutenção preventiva trimestral", nda: false,
    value: "R$ 120.000",
  },
  {
    id: "w3", system: "Elétrica", component: "Quadros e cabeamento estrutural",
    supplier: "Siemens Certificado", startDate: "Mar 2023", endDate: "Mar 2028",
    status: "active", daysLeft: 668, icon: "bolt.fill",
    coverage: "Componentes certificados, resposta em 2h", nda: false,
    value: "R$ 85.000",
  },
  {
    id: "w4", system: "Hidráulica", component: "Piscina aquecida e Spa",
    supplier: "AquaLux Services", startDate: "Nov 2022", endDate: "Nov 2025",
    status: "expired", daysLeft: -180, icon: "drop.circle.fill",
    coverage: "Equipamentos de bombeamento, tratamento de água", nda: true,
    value: "R$ 62.000",
  },
  {
    id: "w5", system: "Revestimentos", component: "Mármore e pedras nobres",
    supplier: "Casagrande Mármores", startDate: "Jul 2023", endDate: "Jul 2028",
    status: "active", daysLeft: 762, icon: "square.fill",
    coverage: "Trincas estruturais, limpeza técnica anual inclusa", nda: false,
    value: "R$ 390.000",
  },
  {
    id: "w6", system: "Automação", component: "Smart Home completo — 47 pontos",
    supplier: "Control4 Premium", startDate: "Feb 2024", endDate: "Feb 2027",
    status: "active", daysLeft: 628, icon: "cpu.fill",
    coverage: "Hardware, software e atualizações de firmware vitalício", nda: true,
    value: "R$ 210.000",
  },
  {
    id: "w7", system: "Estrutura", component: "Fundação e pilares",
    supplier: "Monterra Engenharia", startDate: "Jan 2023", endDate: "Jan 2033",
    status: "active", daysLeft: 2420, icon: "building.2.fill",
    coverage: "Garantia decenal conforme ABNT NBR 15575", nda: false,
    value: "R$ 2.800.000",
  },
];

const MAINTENANCES: Maintenance[] = [
  {
    id: "m1", title: "Revisão HVAC — Filtros e recarga de gás",
    category: "Climatização", date: "Hoje", daysFromNow: 0,
    status: "overdue", icon: "thermometer",
    technician: "João Silva (Carrier Gold)", cost: "R$ 850",
    frequency: "Trimestral",
  },
  {
    id: "m2", title: "Inspeção impermeabilização — Áreas molhadas",
    category: "Impermeabilização", date: "Em 3 dias", daysFromNow: 3,
    status: "scheduled", icon: "drop.fill",
    technician: "Pedro Andrade (HidroTech)", cost: "R$ 1.200",
    frequency: "Semestral",
  },
  {
    id: "m3", title: "Limpeza e calibração — Sistema de automação",
    category: "Automação", date: "Em 12 dias", daysFromNow: 12,
    status: "scheduled", icon: "cpu.fill",
    technician: "Control4 Premium Team", cost: "R$ 2.400",
    frequency: "Anual",
  },
  {
    id: "m4", title: "Polimento e selagem — Mármores e granitos",
    category: "Revestimentos", date: "Em 28 dias", daysFromNow: 28,
    status: "scheduled", icon: "square.fill",
    technician: "Casagrande Mármores", cost: "R$ 4.800",
    frequency: "Anual",
  },
  {
    id: "m5", title: "Teste de pressão — Rede hidráulica",
    category: "Hidráulica", date: "15 Mar", daysFromNow: -5,
    status: "completed", icon: "drop.circle.fill",
    technician: "AquaLux Services", cost: "R$ 680",
    frequency: "Semestral",
    notes: "Concluído com êxito. Pressão dentro dos limites. Próxima: Set/2026.",
  },
  {
    id: "m6", title: "Inspeção elétrica completa — Quadros",
    category: "Elétrica", date: "Em 45 dias", daysFromNow: 45,
    status: "scheduled", icon: "bolt.fill",
    technician: "Siemens Certificado", cost: "R$ 1.950",
    frequency: "Anual",
  },
];

const TECH_DOCS: TechDoc[] = [
  {
    id: "d1", title: "As-Built Completo — Plantas Executivas",
    type: "asbuilt", date: "Jan 2023", size: "48,2 MB",
    icon: "doc.fill", system: "Estrutural / Arquitetônico", confidential: true,
  },
  {
    id: "d2", title: "Manual do Proprietário — Edificação",
    type: "manual", date: "Mar 2023", size: "12,7 MB",
    icon: "book.fill", system: "Geral", confidential: false,
  },
  {
    id: "d3", title: "Certificado ABNT NBR 15575 — Desempenho",
    type: "certificate", date: "Feb 2023", size: "3,4 MB",
    icon: "checkmark.seal.fill", system: "Estrutural", confidential: false,
  },
  {
    id: "d4", title: "Laudo Técnico — Sistema Elétrico",
    type: "report", date: "Mar 2025", size: "6,1 MB",
    icon: "bolt.fill", system: "Elétrica", confidential: false,
  },
  {
    id: "d5", title: "Memorial Descritivo — Acabamentos Premium",
    type: "manual", date: "Jun 2023", size: "8,9 MB",
    icon: "list.bullet.rectangle", system: "Revestimentos", confidential: false,
  },
  {
    id: "d6", title: "Relatório Inspeção — Impermeabilização [CONFIDENCIAL NDA]",
    type: "report", date: "Jan 2026", size: "4,2 MB",
    icon: "drop.fill", system: "Impermeabilização", confidential: true,
  },
];

type ActiveSection = "garantias" | "calendario" | "dossie";

// ─── Helpers ──────────────────────────────────────────────
function statusWarrantyColor(status: WarrantyStatus, colors: ReturnType<typeof useColors>) {
  if (status === "active") return colors.success;
  if (status === "expiring") return colors.warning;
  return colors.error;
}

function statusMaintColor(status: MaintenanceStatus, colors: ReturnType<typeof useColors>) {
  if (status === "completed") return colors.success;
  if (status === "overdue") return colors.error;
  return colors.gold;
}

function docTypeLabel(type: DocType) {
  const map: Record<DocType, string> = {
    warranty: "GARANTIA", manual: "MANUAL", certificate: "CERT.",
    report: "LAUDO", asbuilt: "AS-BUILT",
  };
  return map[type];
}

// ─── Warranty Card ────────────────────────────────────────
function WarrantyCard({ w, colors, onPress }: {
  w: Warranty; colors: ReturnType<typeof useColors>;
  onPress: () => void;
}) {
  const sc = statusWarrantyColor(w.status, colors);
  const pct = w.daysLeft <= 0 ? 0 : Math.min(100, (w.daysLeft / 1825) * 100);
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12,
        borderLeftWidth: 3, borderLeftColor: sc,
        shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 10 }}>
        <View style={{
          width: 40, height: 40, borderRadius: 10,
          backgroundColor: `${sc}18`, alignItems: "center", justifyContent: "center", marginRight: 12,
        }}>
          <IconSymbol name={w.icon} size={20} color={sc} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground, flex: 1 }}>
              {w.system}
            </Text>
            {w.nda && (
              <View style={{
                backgroundColor: `${colors.earth}20`, paddingHorizontal: 6, paddingVertical: 2,
                borderRadius: 6, borderWidth: 1, borderColor: `${colors.earth}40`,
              }}>
                <Text style={{ fontSize: 9, fontWeight: "800", color: colors.earth, letterSpacing: 0.5 }}>
                  NDA
                </Text>
              </View>
            )}
          </View>
          <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>{w.component}</Text>
          <Text style={{ fontSize: 11, color: colors.muted }}>{w.supplier}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <View style={{
            backgroundColor: `${sc}18`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
          }}>
            <Text style={{ fontSize: 10, fontWeight: "700", color: sc }}>
              {w.status === "expired" ? "EXPIRADA" : w.status === "expiring" ? "EXPIRANDO" : "ATIVA"}
            </Text>
          </View>
          <Text style={{ fontSize: 10, color: colors.muted, marginTop: 4 }}>
            {w.daysLeft > 0 ? `${w.daysLeft}d restantes` : "Vencida"}
          </Text>
        </View>
      </View>
      {/* Progress bar */}
      <View style={{
        height: 4, backgroundColor: `${sc}20`, borderRadius: 2, overflow: "hidden", marginBottom: 8,
      }}>
        <View style={{ width: `${pct}%`, height: 4, backgroundColor: sc, borderRadius: 2 }} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 10, color: colors.muted }}>
          {w.startDate} → {w.endDate}
        </Text>
        <Text style={{ fontSize: 10, color: colors.gold, fontWeight: "700" }}>{w.value}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────
export default function CodexScreen() {
  const colors = useColors();
  const [section, setSection] = useState<ActiveSection>("garantias");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<WarrantyStatus | "all">("all");
  const [selected, setSelected] = useState<Warranty | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const spinAnim = useRef(new Animated.Value(0)).current;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Animated.loop(Animated.timing(spinAnim, { toValue: 1, duration: 800, useNativeDriver: true }), { iterations: 2 }).start();
    await new Promise(r => setTimeout(r, 1200));
    setRefreshing(false);
    spinAnim.setValue(0);
  }, []);

  const filteredWarranties = WARRANTIES.filter(w => {
    const matchSearch = search === "" ||
      w.system.toLowerCase().includes(search.toLowerCase()) ||
      w.component.toLowerCase().includes(search.toLowerCase()) ||
      w.supplier.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || w.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const activeCount = WARRANTIES.filter(w => w.status === "active").length;
  const expiringCount = WARRANTIES.filter(w => w.status === "expiring").length;
  const expiredCount = WARRANTIES.filter(w => w.status === "expired").length;
  const totalValue = "R$ 3,72M";

  const tabs: { key: ActiveSection; label: string; icon: IconSymbolName }[] = [
    { key: "garantias", label: "Garantias", icon: "shield.fill" },
    { key: "calendario", label: "Calendário", icon: "calendar" },
    { key: "dossie", label: "Dossiê", icon: "folder.fill" },
  ];

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* ── Header ── */}
        <View style={{ padding: 20, paddingTop: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
            <View style={{
              width: 36, height: 36, borderRadius: 10,
              backgroundColor: `${colors.primary}18`, alignItems: "center", justifyContent: "center", marginRight: 10,
            }}>
              <IconSymbol name="book.fill" size={18} color={colors.primary} />
            </View>
            <View>
              <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground, letterSpacing: -0.3 }}>
                Monterra Codex
              </Text>
              <Text style={{ fontSize: 11, color: colors.muted, letterSpacing: 0.8, textTransform: "uppercase" }}>
                Manual Vivo · Custódia Documental
              </Text>
            </View>
          </View>
        </View>

        {/* ── KPI Strip ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingBottom: 4 }}>
          {[
            { label: "Ativas", value: activeCount.toString(), color: colors.success, icon: "checkmark.shield.fill" as IconSymbolName },
            { label: "Expirando", value: expiringCount.toString(), color: colors.warning, icon: "exclamationmark.shield.fill" as IconSymbolName },
            { label: "Expiradas", value: expiredCount.toString(), color: colors.error, icon: "xmark.shield.fill" as IconSymbolName },
            { label: "Valor Coberto", value: totalValue, color: colors.gold, icon: "star.fill" as IconSymbolName },
          ].map((kpi, i) => (
            <View key={i} style={{
              backgroundColor: colors.surface, borderRadius: 14, padding: 14, minWidth: 110,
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
        <View style={{
          flexDirection: "row", margin: 20, backgroundColor: colors.cream,
          borderRadius: 14, padding: 4,
        }}>
          {tabs.map(t => (
            <TouchableOpacity
              key={t.key}
              onPress={() => { setSection(t.key); Haptics.selectionAsync(); }}
              style={{
                flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                paddingVertical: 9, paddingHorizontal: 8, borderRadius: 10, gap: 5,
                backgroundColor: section === t.key ? colors.surface : "transparent",
                shadowColor: section === t.key ? "#000" : "transparent",
                shadowOpacity: 0.06, shadowRadius: 4, elevation: section === t.key ? 2 : 0,
              }}
            >
              <IconSymbol name={t.icon} size={14} color={section === t.key ? colors.primary : colors.muted} />
              <Text style={{
                fontSize: 12, fontWeight: "700",
                color: section === t.key ? colors.primary : colors.muted,
              }}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ══ SECTION: GARANTIAS ══ */}
        {section === "garantias" && (
          <View style={{ paddingHorizontal: 20 }}>
            {/* Search + filter */}
            <View style={{
              flexDirection: "row", alignItems: "center",
              backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 12,
              marginBottom: 12, borderWidth: 1, borderColor: colors.border,
            }}>
              <IconSymbol name="magnifyingglass" size={16} color={colors.muted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar sistema, componente ou fornecedor..."
                placeholderTextColor={colors.muted}
                style={{ flex: 1, paddingVertical: 11, paddingLeft: 8, fontSize: 13, color: colors.foreground }}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <IconSymbol name="xmark.circle.fill" size={16} color={colors.muted} />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 16 }}>
              {([["all", "Todas"], ["active", "Ativas"], ["expiring", "Expirando"], ["expired", "Expiradas"]] as const).map(([k, l]) => (
                <TouchableOpacity
                  key={k}
                  onPress={() => { setFilterStatus(k); Haptics.selectionAsync(); }}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
                    backgroundColor: filterStatus === k ? colors.primary : colors.surface,
                    borderWidth: 1,
                    borderColor: filterStatus === k ? colors.primary : colors.border,
                  }}
                >
                  <Text style={{
                    fontSize: 12, fontWeight: "600",
                    color: filterStatus === k ? "#fff" : colors.muted,
                  }}>
                    {l}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {filteredWarranties.length === 0 ? (
              <View style={{ alignItems: "center", paddingVertical: 40 }}>
                <IconSymbol name="magnifyingglass" size={32} color={colors.muted} />
                <Text style={{ color: colors.muted, marginTop: 12, fontSize: 14 }}>Nenhuma garantia encontrada</Text>
              </View>
            ) : (
              filteredWarranties.map(w => (
                <WarrantyCard
                  key={w.id}
                  w={w}
                  colors={colors}
                  onPress={() => { setSelected(w); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                />
              ))
            )}
          </View>
        )}

        {/* ══ SECTION: CALENDÁRIO ══ */}
        {section === "calendario" && (
          <View style={{ paddingHorizontal: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Manutenções Preventivas
            </Text>
            {MAINTENANCES.map(m => {
              const sc = statusMaintColor(m.status, colors);
              return (
                <View key={m.id} style={{
                  backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12,
                  borderLeftWidth: 3, borderLeftColor: sc,
                  shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
                }}>
                  <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                    <View style={{
                      width: 38, height: 38, borderRadius: 10,
                      backgroundColor: `${sc}18`, alignItems: "center", justifyContent: "center", marginRight: 12,
                    }}>
                      <IconSymbol name={m.icon} size={18} color={sc} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground }}>{m.title}</Text>
                      <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                        {m.category} · {m.frequency}
                      </Text>
                      {m.technician && (
                        <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>
                          Técnico: {m.technician}
                        </Text>
                      )}
                      {m.notes && (
                        <Text style={{ fontSize: 11, color: colors.success, marginTop: 4, fontStyle: "italic" }}>
                          {m.notes}
                        </Text>
                      )}
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 4 }}>
                      <View style={{
                        backgroundColor: `${sc}18`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
                      }}>
                        <Text style={{ fontSize: 10, fontWeight: "700", color: sc }}>
                          {m.status === "completed" ? "CONCLUÍDO" : m.status === "overdue" ? "ATRASADO" : "AGENDADO"}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 11, fontWeight: "600", color: colors.muted }}>{m.date}</Text>
                      {m.cost && <Text style={{ fontSize: 11, color: colors.gold, fontWeight: "700" }}>{m.cost}</Text>}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ══ SECTION: DOSSIÊ ══ */}
        {section === "dossie" && (
          <View style={{ paddingHorizontal: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Dossiê Técnico do Imóvel
            </Text>

            {/* Upload Banner */}
            <TouchableOpacity
              style={{
                backgroundColor: `${colors.primary}10`, borderRadius: 14, padding: 16,
                borderWidth: 1.5, borderColor: `${colors.primary}30`, borderStyle: "dashed",
                alignItems: "center", marginBottom: 16,
              }}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <IconSymbol name="plus.circle.fill" size={28} color={colors.primary} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.primary, marginTop: 8 }}>
                Adicionar Documento
              </Text>
              <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                PDF, DWG, CAD, JPG · Até 100 MB
              </Text>
            </TouchableOpacity>

            {TECH_DOCS.map(doc => (
              <TouchableOpacity
                key={doc.id}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                style={{
                  backgroundColor: colors.surface, borderRadius: 14, padding: 16, marginBottom: 10,
                  flexDirection: "row", alignItems: "center",
                  shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
                  borderWidth: doc.confidential ? 1 : 0,
                  borderColor: doc.confidential ? `${colors.earth}40` : "transparent",
                }}
              >
                <View style={{
                  width: 42, height: 42, borderRadius: 10,
                  backgroundColor: `${colors.primary}15`, alignItems: "center", justifyContent: "center", marginRight: 12,
                }}>
                  <IconSymbol name={doc.icon} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground }} numberOfLines={1}>
                    {doc.title}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
                    {doc.system} · {doc.date} · {doc.size}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <View style={{
                    backgroundColor: `${colors.accent}18`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
                  }}>
                    <Text style={{ fontSize: 9, fontWeight: "800", color: colors.accent, letterSpacing: 0.5 }}>
                      {docTypeLabel(doc.type)}
                    </Text>
                  </View>
                  {doc.confidential && (
                    <View style={{
                      backgroundColor: `${colors.earth}18`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
                    }}>
                      <Text style={{ fontSize: 9, fontWeight: "800", color: colors.earth, letterSpacing: 0.5 }}>
                        NDA
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* ── Warranty Detail Modal ── */}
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
              <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground }}>
                Detalhe da Garantia
              </Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ padding: 20 }}>
              <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20, marginBottom: 16 }}>
                {[
                  ["Sistema", selected.system],
                  ["Componente", selected.component],
                  ["Fornecedor", selected.supplier],
                  ["Período", `${selected.startDate} → ${selected.endDate}`],
                  ["Dias Restantes", selected.daysLeft > 0 ? `${selected.daysLeft} dias` : "Vencida"],
                  ["Cobertura Estimada", selected.value],
                  ["NDA", selected.nda ? "Sim — Protocolo NDA ativo" : "Não"],
                ].map(([k, v]) => (
                  <View key={k} style={{
                    flexDirection: "row", justifyContent: "space-between",
                    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border,
                  }}>
                    <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>{k}</Text>
                    <Text style={{ fontSize: 13, color: colors.foreground, fontWeight: "700", flex: 1, textAlign: "right" }}>
                      {v}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={{ backgroundColor: `${colors.primary}10`, borderRadius: 14, padding: 16 }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: colors.primary, marginBottom: 6 }}>
                  Cobertura Detalhada
                </Text>
                <Text style={{ fontSize: 13, color: colors.foreground, lineHeight: 20 }}>
                  {selected.coverage}
                </Text>
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>
    </ScreenContainer>
  );
}
