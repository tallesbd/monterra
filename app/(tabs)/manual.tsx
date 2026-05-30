import {
  ScrollView, Text, View, TouchableOpacity,
  TextInput, Modal, Platform, Alert
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// ─── Types ───────────────────────────────────────────────
type WarrantyStatus = "active" | "expiring" | "expired";
type MaintenanceStatus = "scheduled" | "overdue" | "completed";
type DocType = "warranty" | "manual" | "certificate" | "report";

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
}

interface TechDoc {
  id: string;
  title: string;
  type: DocType;
  date: string;
  size: string;
  icon: IconSymbolName;
  system: string;
}

// ─── Demo Data ────────────────────────────────────────────
const WARRANTIES: Warranty[] = [
  {
    id: "w1", system: "Impermeabilização", component: "Cobertura e terraços",
    supplier: "HidroTech Premium", startDate: "Jun 2023", endDate: "Jun 2026",
    status: "expiring", daysLeft: 12,
    icon: "drop.fill", coverage: "Infiltração total, reparos emergenciais 24/7", nda: true,
  },
  {
    id: "w2", system: "Climatização", component: "Sistema VRF completo",
    supplier: "Carrier Gold Partner", startDate: "Jan 2024", endDate: "Jan 2029",
    status: "active", daysLeft: 975,
    icon: "thermometer", coverage: "Peças e mão-de-obra, manutenção preventiva trimestral", nda: false,
  },
  {
    id: "w3", system: "Elétrica", component: "Quadros e cabeamento",
    supplier: "Siemens Certificado", startDate: "Mar 2023", endDate: "Mar 2028",
    status: "active", daysLeft: 668,
    icon: "bolt.fill", coverage: "Componentes certificados, resposta em 2h", nda: false,
  },
  {
    id: "w4", system: "Hidráulica", component: "Piscina e Spa",
    supplier: "AquaLux Services", startDate: "Nov 2022", endDate: "Nov 2025",
    status: "expired", daysLeft: -180,
    icon: "drop.circle.fill", coverage: "Equipamentos de bombeamento, tratamento de água", nda: true,
  },
  {
    id: "w5", system: "Revestimentos", component: "Mármore e pedras",
    supplier: "Casagrande Mármores", startDate: "Jul 2023", endDate: "Jul 2028",
    status: "active", daysLeft: 762,
    icon: "square.fill", coverage: "Trincas estruturais, limpeza técnica anual", nda: false,
  },
  {
    id: "w6", system: "Automação", component: "Smart Home completa",
    supplier: "Control4 Premium", startDate: "Feb 2024", endDate: "Feb 2027",
    status: "active", daysLeft: 628,
    icon: "cpu.fill", coverage: "Hardware, software e atualizações de firmware", nda: true,
  },
];

const MAINTENANCES: Maintenance[] = [
  {
    id: "m1", title: "Revisão HVAC — Filtros e gás",
    category: "Climatização", date: "Hoje", daysFromNow: 0,
    status: "overdue", icon: "thermometer",
    technician: "João Silva (Carrier Gold)", cost: "R$ 850",
  },
  {
    id: "m2", title: "Vistoria elétrica semestral",
    category: "Elétrica", date: "Amanhã", daysFromNow: 1,
    status: "scheduled", icon: "bolt.fill",
    technician: "Elétrica Bezerra Ltda", cost: "R$ 1.200",
  },
  {
    id: "m3", title: "Limpeza de caixas d'água",
    category: "Hidráulica", date: "05 Jun", daysFromNow: 5,
    status: "scheduled", icon: "drop.fill",
    technician: "HidroClean Premium", cost: "R$ 680",
  },
  {
    id: "m4", title: "Manutenção jardim vertical",
    category: "Paisagismo", date: "08 Jun", daysFromNow: 8,
    status: "scheduled", icon: "leaf.fill",
    technician: "Verde Nobre Paisagismo", cost: "R$ 1.500",
  },
  {
    id: "m5", title: "Calibração sistema de segurança",
    category: "Segurança", date: "12 Jun", daysFromNow: 12,
    status: "scheduled", icon: "shield.fill",
    technician: "SecureLife Premium", cost: "R$ 950",
  },
  {
    id: "m6", title: "Tratamento piscina e spa",
    category: "Piscina", date: "15 Jun", daysFromNow: 15,
    status: "scheduled", icon: "drop.circle.fill",
    technician: "AquaLux Services", cost: "R$ 750",
  },
];

const HISTORY: TechDoc[] = [
  { id: "h1", title: "Laudo hidráulico — Reforma banheiro", type: "report", date: "Mar 2026", size: "2.4 MB", icon: "doc.text.fill", system: "Hidráulica" },
  { id: "h2", title: "Manual do Sistema VRF", type: "manual", date: "Jan 2024", size: "8.1 MB", icon: "book.fill", system: "Climatização" },
  { id: "h3", title: "Certificado de Vistoria Elétrica", type: "certificate", date: "Out 2025", size: "512 KB", icon: "checkmark.seal.fill", system: "Elétrica" },
  { id: "h4", title: "Relatório Anual Manutenções 2025", type: "report", date: "Jan 2026", size: "4.7 MB", icon: "chart.bar.doc.horizontal.fill", system: "Geral" },
  { id: "h5", title: "Garantia Impermeabilização — Cobertura", type: "warranty", date: "Jun 2023", size: "1.1 MB", icon: "shield.lefthalf.filled", system: "Impermeabilização" },
];

const SYSTEMS = ["Todos", "Climatização", "Elétrica", "Hidráulica", "Impermeabilização", "Automação", "Estrutura", "Paisagismo"];

// ─── Status Config ─────────────────────────────────────────
const WARRANTY_STATUS: Record<WarrantyStatus, { label: string; color: string; bg: string }> = {
  active: { label: "Ativa", color: "#059669", bg: "#05966915" },
  expiring: { label: "Expirando", color: "#D97706", bg: "#D9770615" },
  expired: { label: "Expirada", color: "#DC2626", bg: "#DC262615" },
};

const MAINTENANCE_STATUS: Record<MaintenanceStatus, { label: string; color: string }> = {
  scheduled: { label: "Agendado", color: "#0EA5E9" },
  overdue: { label: "Atrasado", color: "#DC2626" },
  completed: { label: "Concluído", color: "#059669" },
};

type ViewTab = "warranties" | "calendar" | "history";

export default function ManualVivoScreen() {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<ViewTab>("warranties");
  const [selectedSystem, setSelectedSystem] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWarranty, setSelectedWarranty] = useState<Warranty | null>(null);
  const [selectedMaintenance, setSelectedMaintenance] = useState<Maintenance | null>(null);
  const [calendarMonth] = useState("Junho 2026");

  const hap = () => { if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };

  const filteredWarranties = WARRANTIES.filter(w => {
    const matchSys = selectedSystem === "Todos" || w.system === selectedSystem;
    const matchSearch = w.system.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.component.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.supplier.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSys && matchSearch;
  });

  const activeCount = WARRANTIES.filter(w => w.status === "active").length;
  const expiringCount = WARRANTIES.filter(w => w.status === "expiring").length;
  const expiredCount = WARRANTIES.filter(w => w.status === "expired").length;

  const TABS: { key: ViewTab; label: string; icon: IconSymbolName }[] = [
    { key: "warranties", label: "Garantias", icon: "shield.fill" },
    { key: "calendar", label: "Calendário", icon: "calendar" },
    { key: "history", label: "Histórico", icon: "doc.text.fill" },
  ];

  return (
    <ScreenContainer>
      {/* ── Header ── */}
      <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 }}>
        <View className="flex-row items-center justify-between mb-1">
          <View>
            <Text style={{ fontSize: 11, color: colors.primary, fontWeight: "700", letterSpacing: 1.5, textTransform: "uppercase" }}>
              Camada 01
            </Text>
            <Text style={{ fontSize: 22, fontWeight: "800", color: colors.foreground }}>Manual Vivo</Text>
          </View>
          <TouchableOpacity
            onPress={() => { hap(); Alert.alert("Upload", "Adicionar documento técnico"); }}
            style={{
              flexDirection: "row", alignItems: "center", gap: 6,
              backgroundColor: colors.primary, borderRadius: 12,
              paddingHorizontal: 14, paddingVertical: 8,
            }}
          >
            <IconSymbol name="plus" size={14} color="#fff" />
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Documento</Text>
          </TouchableOpacity>
        </View>

        {/* Summary badges */}
        <View className="flex-row gap-3 mt-3">
          {[
            { label: "Ativas", value: activeCount, color: "#059669" },
            { label: "Expirando", value: expiringCount, color: "#D97706" },
            { label: "Expiradas", value: expiredCount, color: "#DC2626" },
          ].map((badge) => (
            <View key={badge.label} style={{
              flex: 1, alignItems: "center", backgroundColor: `${badge.color}12`,
              borderRadius: 12, paddingVertical: 8, borderWidth: 1, borderColor: `${badge.color}25`,
            }}>
              <Text style={{ fontSize: 20, fontWeight: "800", color: badge.color }}>{badge.value}</Text>
              <Text style={{ fontSize: 10, fontWeight: "600", color: badge.color }}>{badge.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Tab Switcher ── */}
      <View style={{
        flexDirection: "row", marginHorizontal: 24, marginBottom: 16,
        backgroundColor: colors.surface, borderRadius: 14, padding: 4,
        borderWidth: 1, borderColor: colors.border,
      }}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => { hap(); setActiveTab(tab.key); }}
            style={{
              flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
              gap: 5, paddingVertical: 8, borderRadius: 10,
              backgroundColor: activeTab === tab.key ? colors.primary : "transparent",
            }}
          >
            <IconSymbol name={tab.icon} size={13} color={activeTab === tab.key ? "#fff" : colors.muted} />
            <Text style={{
              fontSize: 12, fontWeight: "700",
              color: activeTab === tab.key ? "#fff" : colors.muted,
            }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>

        {/* ══ WARRANTIES TAB ══ */}
        {activeTab === "warranties" && (
          <View style={{ paddingHorizontal: 24 }}>
            {/* Search */}
            <View style={{
              flexDirection: "row", alignItems: "center",
              backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1,
              borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12,
            }}>
              <IconSymbol name="magnifyingglass" size={16} color={colors.muted} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Buscar sistema, componente ou fornecedor..."
                placeholderTextColor={colors.muted}
                style={{ flex: 1, marginLeft: 8, fontSize: 13, color: colors.foreground }}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <IconSymbol name="xmark.circle.fill" size={16} color={colors.muted} />
                </TouchableOpacity>
              )}
            </View>

            {/* System filter chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              <View className="flex-row gap-2">
                {SYSTEMS.map((sys) => (
                  <TouchableOpacity
                    key={sys}
                    onPress={() => { hap(); setSelectedSystem(sys); }}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
                      backgroundColor: selectedSystem === sys ? colors.primary : colors.surface,
                      borderWidth: 1, borderColor: selectedSystem === sys ? colors.primary : colors.border,
                    }}
                  >
                    <Text style={{
                      fontSize: 12, fontWeight: "600",
                      color: selectedSystem === sys ? "#fff" : colors.muted,
                    }}>
                      {sys}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Warranty cards */}
            {filteredWarranties.map((w) => {
              const cfg = WARRANTY_STATUS[w.status];
              return (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => { hap(); setSelectedWarranty(w); }}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 16, padding: 16,
                    marginBottom: 10, borderWidth: 1, borderColor: colors.border,
                    borderLeftWidth: 3, borderLeftColor: cfg.color,
                  }}
                  activeOpacity={0.75}
                >
                  <View className="flex-row items-start">
                    <View style={{
                      width: 40, height: 40, borderRadius: 10,
                      backgroundColor: `${cfg.color}18`, alignItems: "center",
                      justifyContent: "center", marginRight: 12,
                    }}>
                      <IconSymbol name={w.icon} size={19} color={cfg.color} />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center justify-between mb-1">
                        <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, flex: 1, marginRight: 8 }}>
                          {w.system}
                        </Text>
                        <View style={{
                          backgroundColor: cfg.bg, paddingHorizontal: 8,
                          paddingVertical: 3, borderRadius: 8,
                        }}>
                          <Text style={{ fontSize: 10, fontWeight: "700", color: cfg.color }}>{cfg.label}</Text>
                        </View>
                      </View>
                      <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 6 }}>{w.component}</Text>
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-1">
                          <IconSymbol name="building.2.fill" size={11} color={colors.muted} />
                          <Text style={{ fontSize: 11, color: colors.muted }}>{w.supplier}</Text>
                          {w.nda && (
                            <View style={{
                              backgroundColor: `${colors.gold}20`, paddingHorizontal: 5,
                              paddingVertical: 1, borderRadius: 4, marginLeft: 4,
                            }}>
                              <Text style={{ fontSize: 9, fontWeight: "700", color: colors.gold }}>NDA</Text>
                            </View>
                          )}
                        </View>
                        <Text style={{ fontSize: 11, color: colors.muted }}>
                          {w.status === "expired"
                            ? `Expirou há ${Math.abs(w.daysLeft)} dias`
                            : `${w.daysLeft} dias restantes`}
                        </Text>
                      </View>
                      <View style={{
                        marginTop: 10, height: 4, borderRadius: 4,
                        backgroundColor: `${cfg.color}20`, overflow: "hidden",
                      }}>
                        <View style={{
                          height: 4, borderRadius: 4, backgroundColor: cfg.color,
                          width: w.status === "expired" ? "100%" :
                            w.daysLeft < 30 ? "95%" :
                            w.daysLeft < 90 ? "75%" : `${Math.max(10, 100 - (w.daysLeft / 18))}%`,
                        }} />
                      </View>
                      <View className="flex-row items-center justify-between mt-2">
                        <Text style={{ fontSize: 10, color: colors.muted }}>{w.startDate}</Text>
                        <Text style={{ fontSize: 10, color: colors.muted }}>Vence: {w.endDate}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ══ CALENDAR TAB ══ */}
        {activeTab === "calendar" && (
          <View style={{ paddingHorizontal: 24 }}>
            <View className="flex-row items-center justify-between mb-16px">
              <TouchableOpacity style={{
                width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface,
                borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center",
              }}>
                <IconSymbol name="chevron.left" size={16} color={colors.primary} />
              </TouchableOpacity>
              <Text style={{ fontSize: 17, fontWeight: "700", color: colors.foreground }}>{calendarMonth}</Text>
              <TouchableOpacity style={{
                width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface,
                borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center",
              }}>
                <IconSymbol name="chevron.right" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Calendar grid */}
            <View style={{
              backgroundColor: colors.surface, borderRadius: 16, padding: 16,
              borderWidth: 1, borderColor: colors.border, marginBottom: 20,
            }}>
              <View className="flex-row justify-between mb-3">
                {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
                  <Text key={d} style={{ flex: 1, textAlign: "center", fontSize: 11, fontWeight: "700", color: colors.muted }}>
                    {d}
                  </Text>
                ))}
              </View>
              {/* Simplified calendar grid for June 2026 (starts Saturday) */}
              {[
                [null, null, null, null, null, null, 1],
                [2, 3, 4, 5, 6, 7, 8],
                [9, 10, 11, 12, 13, 14, 15],
                [16, 17, 18, 19, 20, 21, 22],
                [23, 24, 25, 26, 27, 28, 29],
                [30, null, null, null, null, null, null],
              ].map((week, wi) => (
                <View key={wi} className="flex-row justify-between mb-1">
                  {week.map((day, di) => {
                    const hasMaint = [1, 5, 8, 12, 15].includes(day as number);
                    const isToday = day === 1;
                    return (
                      <TouchableOpacity
                        key={di}
                        onPress={() => day && hap()}
                        style={{
                          flex: 1, aspectRatio: 1, maxHeight: 36, borderRadius: 8,
                          alignItems: "center", justifyContent: "center",
                          backgroundColor: isToday ? colors.primary : hasMaint ? `${colors.warning}15` : "transparent",
                        }}
                      >
                        {day && (
                          <>
                            <Text style={{
                              fontSize: 13, fontWeight: isToday || hasMaint ? "700" : "400",
                              color: isToday ? "#fff" : hasMaint ? colors.warning : colors.foreground,
                            }}>
                              {day}
                            </Text>
                            {hasMaint && !isToday && (
                              <View style={{
                                position: "absolute", bottom: 3, width: 4, height: 4,
                                borderRadius: 2, backgroundColor: colors.warning,
                              }} />
                            )}
                          </>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>

            {/* Scheduled maintenances */}
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
              Manutenções Programadas
            </Text>
            {MAINTENANCES.map((m) => {
              const cfg = MAINTENANCE_STATUS[m.status];
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => { hap(); setSelectedMaintenance(m); }}
                  style={{
                    flexDirection: "row", alignItems: "center",
                    backgroundColor: colors.surface, borderRadius: 14, padding: 14,
                    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
                  }}
                  activeOpacity={0.75}
                >
                  <View style={{
                    width: 38, height: 38, borderRadius: 19, marginRight: 12,
                    backgroundColor: `${cfg.color}18`, alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name={m.icon} size={18} color={cfg.color} />
                  </View>
                  <View className="flex-1">
                    <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{m.title}</Text>
                    <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>
                      {m.technician} • {m.cost}
                    </Text>
                  </View>
                  <View>
                    <View style={{
                      backgroundColor: `${cfg.color}18`, paddingHorizontal: 8,
                      paddingVertical: 3, borderRadius: 8, marginBottom: 3,
                    }}>
                      <Text style={{ fontSize: 10, fontWeight: "700", color: cfg.color }}>{cfg.label}</Text>
                    </View>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: colors.muted, textAlign: "right" }}>{m.date}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ══ HISTORY TAB ══ */}
        {activeTab === "history" && (
          <View style={{ paddingHorizontal: 24 }}>
            <View style={{
              backgroundColor: `${colors.gold}12`, borderRadius: 14, padding: 14,
              borderWidth: 1, borderColor: `${colors.gold}30`, marginBottom: 16,
              flexDirection: "row", alignItems: "center", gap: 10,
            }}>
              <IconSymbol name="lock.fill" size={16} color={colors.gold} />
              <Text style={{ flex: 1, fontSize: 12, color: colors.foreground, fontWeight: "500" }}>
                Histórico técnico completo e inviolável do imóvel. Todos os documentos são armazenados com hash de integridade.
              </Text>
            </View>

            {HISTORY.map((doc) => {
              const typeColor: Record<DocType, string> = {
                warranty: "#059669", manual: "#1E3A5F",
                certificate: "#B8860B", report: "#0EA5E9",
              };
              const typeLabel: Record<DocType, string> = {
                warranty: "Garantia", manual: "Manual", certificate: "Certificado", report: "Relatório",
              };
              return (
                <TouchableOpacity
                  key={doc.id}
                  onPress={() => { hap(); Alert.alert(doc.title, `Sistema: ${doc.system}\nData: ${doc.date}\nTamanho: ${doc.size}`); }}
                  style={{
                    flexDirection: "row", alignItems: "center",
                    backgroundColor: colors.surface, borderRadius: 14, padding: 14,
                    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
                  }}
                  activeOpacity={0.75}
                >
                  <View style={{
                    width: 44, height: 44, borderRadius: 12, marginRight: 12,
                    backgroundColor: `${typeColor[doc.type]}15`, alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name={doc.icon} size={20} color={typeColor[doc.type]} />
                  </View>
                  <View className="flex-1">
                    <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{doc.title}</Text>
                    <View className="flex-row items-center gap-2 mt-1">
                      <View style={{
                        backgroundColor: `${typeColor[doc.type]}18`, paddingHorizontal: 6,
                        paddingVertical: 2, borderRadius: 6,
                      }}>
                        <Text style={{ fontSize: 10, fontWeight: "700", color: typeColor[doc.type] }}>
                          {typeLabel[doc.type]}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 11, color: colors.muted }}>{doc.system} • {doc.date}</Text>
                    </View>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <IconSymbol name="arrow.down.circle.fill" size={20} color={colors.primary} />
                    <Text style={{ fontSize: 10, color: colors.muted, marginTop: 2 }}>{doc.size}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              onPress={() => { hap(); Alert.alert("Upload", "Selecione um documento para adicionar ao histórico"); }}
              style={{
                flexDirection: "row", alignItems: "center", justifyContent: "center",
                borderWidth: 2, borderColor: colors.border, borderStyle: "dashed",
                borderRadius: 14, padding: 16, marginTop: 8, gap: 8,
              }}
            >
              <IconSymbol name="plus.circle.fill" size={20} color={colors.primary} />
              <Text style={{ fontSize: 13, fontWeight: "600", color: colors.primary }}>Adicionar documento ao histórico</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ── Warranty Detail Modal ── */}
      <Modal visible={!!selectedWarranty} transparent animationType="slide" onRequestClose={() => setSelectedWarranty(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28,
            padding: 28, maxHeight: "80%",
          }}>
            {selectedWarranty && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View className="flex-row items-center justify-between mb-6">
                  <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground, flex: 1 }}>
                    {selectedWarranty.system}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedWarranty(null)} style={{
                    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name="xmark" size={16} color={colors.muted} />
                  </TouchableOpacity>
                </View>
                {[
                  { label: "Componente", value: selectedWarranty.component },
                  { label: "Fornecedor", value: selectedWarranty.supplier },
                  { label: "Vigência", value: `${selectedWarranty.startDate} → ${selectedWarranty.endDate}` },
                  { label: "Cobertura", value: selectedWarranty.coverage },
                  { label: "Protocolo NDA", value: selectedWarranty.nda ? "Este fornecedor opera sob acordo de confidencialidade (NDA)" : "Não aplicável" },
                ].map((item, i) => (
                  <View key={i} style={{ marginBottom: 16 }}>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 }}>
                      {item.label}
                    </Text>
                    <Text style={{ fontSize: 14, color: colors.foreground }}>{item.value}</Text>
                  </View>
                ))}
                <View className="flex-row gap-3 mt-4">
                  <TouchableOpacity style={{
                    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                    gap: 6, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 12,
                  }}>
                    <IconSymbol name="phone.fill" size={14} color="#fff" />
                    <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Acionar Garantia</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={{
                    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                    gap: 6, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 12,
                    borderWidth: 1, borderColor: colors.border,
                  }}>
                    <IconSymbol name="doc.text.fill" size={14} color={colors.primary} />
                    <Text style={{ fontSize: 13, fontWeight: "700", color: colors.primary }}>Ver Documento</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Maintenance Detail Modal ── */}
      <Modal visible={!!selectedMaintenance} transparent animationType="slide" onRequestClose={() => setSelectedMaintenance(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28,
          }}>
            {selectedMaintenance && (
              <>
                <View className="flex-row items-center justify-between mb-4">
                  <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground, flex: 1 }}>
                    {selectedMaintenance.title}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedMaintenance(null)} style={{
                    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name="xmark" size={16} color={colors.muted} />
                  </TouchableOpacity>
                </View>
                {[
                  { label: "Categoria", value: selectedMaintenance.category },
                  { label: "Data", value: selectedMaintenance.date },
                  { label: "Técnico", value: selectedMaintenance.technician || "A definir" },
                  { label: "Custo estimado", value: selectedMaintenance.cost || "A consultar" },
                ].map((item, i) => (
                  <View key={i} style={{ marginBottom: 12 }}>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8 }}>
                      {item.label}
                    </Text>
                    <Text style={{ fontSize: 14, color: colors.foreground, marginTop: 2 }}>{item.value}</Text>
                  </View>
                ))}
                <TouchableOpacity style={{
                  flexDirection: "row", alignItems: "center", justifyContent: "center",
                  gap: 6, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, marginTop: 8,
                }}>
                  <IconSymbol name="checkmark.circle.fill" size={16} color="#fff" />
                  <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Confirmar / Reagendar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
