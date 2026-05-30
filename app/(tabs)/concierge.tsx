import {
  ScrollView, Text, View, TouchableOpacity,
  TextInput, Modal, Platform, Alert
} from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// ─── Types ────────────────────────────────────────────────
type ServiceCategory = "gastronomy" | "cleaning" | "garden" | "personal" | "event" | "security" | "wellness" | "travel";
type ServiceStatus = "scheduled" | "confirmed" | "in_progress" | "completed" | "cancelled";
type ChecklistStatus = "pending" | "in_progress" | "completed";

interface Service {
  id: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  icon: IconSymbolName;
  date: string;
  time?: string;
  status: ServiceStatus;
  provider?: string;
  notes?: string;
  price?: string;
  guests?: number;
}

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  category: string;
}

interface Routine {
  id: string;
  title: string;
  frequency: string;
  icon: IconSymbolName;
  color: string;
  lastDone: string;
  nextDue: string;
}

interface HospitalityRequest {
  id: string;
  title: string;
  icon: IconSymbolName;
  description: string;
  eta: string;
}

// ─── Demo Data ────────────────────────────────────────────
const SERVICES: Service[] = [
  {
    id: "sv1", title: "Chef privativo — Jantar de negócios",
    category: "gastronomy", categoryLabel: "Gastronomia",
    icon: "fork.knife", date: "Amanhã", time: "18:00", status: "confirmed",
    provider: "Chef Marcos Lima (4 estrelas)", guests: 6, price: "R$ 3.800",
    notes: "Menu degustação 7 tempos. Restrição: sem frutos do mar para 2 convidados.",
  },
  {
    id: "sv2", title: "Limpeza profunda — Terraço + piscina",
    category: "cleaning", categoryLabel: "Limpeza",
    icon: "sparkles", date: "08 Jun", time: "08:00", status: "scheduled",
    provider: "LuxClean Premium", price: "R$ 1.200",
  },
  {
    id: "sv3", title: "Massagem relaxante — Casal",
    category: "wellness", categoryLabel: "Bem-estar",
    icon: "heart.fill", date: "10 Jun", time: "16:00", status: "scheduled",
    provider: "Spa Móvel Zen Premium", price: "R$ 780",
    notes: "Aromaterapia + pedras quentes. Duração: 90 min cada.",
  },
  {
    id: "sv4", title: "Jardinagem semanal",
    category: "garden", categoryLabel: "Jardim",
    icon: "leaf.fill", date: "12 Jun", time: "07:00", status: "scheduled",
    provider: "Verde Nobre Paisagismo", price: "R$ 450",
  },
  {
    id: "sv5", title: "Organização de viagem — Paris",
    category: "travel", categoryLabel: "Viagem",
    icon: "airplane", date: "15 Jun", status: "confirmed",
    provider: "Virtuoso Travel Concierge",
    notes: "Voo particular ORD→CDG. Hotel Plaza Athénée suíte. Transfers e roteiro cultural.",
  },
  {
    id: "sv6", title: "Wine tasting — Seleção Bordeaux",
    category: "gastronomy", categoryLabel: "Gastronomia",
    icon: "wineglass.fill", date: "04 Jun", time: "20:00", status: "completed",
    provider: "Sommelier André Vieira", guests: 4, price: "R$ 2.400",
  },
];

const GOVERNANCE_CHECKLISTS: ChecklistItem[] = [
  { id: "c1", label: "Verificar estoque de insumos de limpeza", done: true, category: "Limpeza" },
  { id: "c2", label: "Conferir funcionamento de todos os eletrodomésticos", done: true, category: "Equipamentos" },
  { id: "c3", label: "Regar plantas internas e verificar jardim vertical", done: false, category: "Jardim" },
  { id: "c4", label: "Testar sistema de som e automação", done: false, category: "Tecnologia" },
  { id: "c5", label: "Verificar nível da adega climatizada", done: true, category: "Adega" },
  { id: "c6", label: "Confirmar agendamentos da semana com fornecedores", done: false, category: "Agenda" },
  { id: "c7", label: "Inspecionar piscina e spa (pH e temperatura)", done: false, category: "Piscina" },
  { id: "c8", label: "Revisão de segurança — câmeras e alarme", done: true, category: "Segurança" },
];

const ROUTINES: Routine[] = [
  { id: "r1", title: "Limpeza diária", frequency: "Diário", icon: "sparkles", color: "#0EA5E9", lastDone: "Hoje, 09:00", nextDue: "Amanhã, 09:00" },
  { id: "r2", title: "Jardinagem semanal", frequency: "Semanal", icon: "leaf.fill", color: "#059669", lastDone: "05 Jun", nextDue: "12 Jun" },
  { id: "r3", title: "Tratamento piscina", frequency: "Semanal", icon: "drop.fill", color: "#0EA5E9", lastDone: "04 Jun", nextDue: "11 Jun" },
  { id: "r4", title: "Inspeção de segurança", frequency: "Quinzenal", icon: "shield.fill", color: "#8B5CF6", lastDone: "01 Jun", nextDue: "15 Jun" },
  { id: "r5", title: "Revisão de estoque geral", frequency: "Mensal", icon: "list.bullet.clipboard.fill", color: "#D97706", lastDone: "01 Jun", nextDue: "01 Jul" },
];

const HOSPITALITY: HospitalityRequest[] = [
  { id: "h1", title: "Solicitar amenities de boas-vindas", icon: "gift.fill", description: "Flores, champanhe e cartão personalizado para convidados VIP", eta: "4 horas" },
  { id: "h2", title: "Preparar quarto de hóspedes", icon: "bed.double.fill", description: "Limpeza especial, amenities premium e configuração personalizada", eta: "2 horas" },
  { id: "h3", title: "Reserva de restaurante premium", icon: "fork.knife", description: "Mesa para 4 pessoas nos melhores restaurantes da cidade", eta: "1 hora" },
  { id: "h4", title: "Transfer com motorista", icon: "car.fill", description: "Veículo premium com motorista para convidados", eta: "30 min" },
  { id: "h5", title: "Arranjo floral especial", icon: "camera.macro", description: "Composição de flores frescas para evento ou visita especial", eta: "3 horas" },
];

const CATEGORY_COLORS: Record<ServiceCategory, string> = {
  gastronomy: "#B8860B", cleaning: "#0EA5E9", garden: "#059669",
  personal: "#8B5CF6", event: "#DC2626", security: "#374151",
  wellness: "#EC4899", travel: "#7C3AED",
};

const SERVICE_STATUS_CFG: Record<ServiceStatus, { label: string; color: string; bg: string }> = {
  scheduled: { label: "Agendado", color: "#0EA5E9", bg: "#0EA5E915" },
  confirmed: { label: "Confirmado", color: "#059669", bg: "#05966915" },
  in_progress: { label: "Em andamento", color: "#D97706", bg: "#D9770615" },
  completed: { label: "Concluído", color: "#6B7280", bg: "#6B728015" },
  cancelled: { label: "Cancelado", color: "#DC2626", bg: "#DC262615" },
};

type ConciergeView = "agenda" | "governance" | "hospitality";

export default function ConciergeScreen() {
  const colors = useColors();
  const [activeView, setActiveView] = useState<ConciergeView>("agenda");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedHospitality, setSelectedHospitality] = useState<HospitalityRequest | null>(null);
  const [showNewService, setShowNewService] = useState(false);
  const [checklists, setChecklists] = useState(GOVERNANCE_CHECKLISTS);
  const [newServiceTitle, setNewServiceTitle] = useState("");
  const [newServiceDate, setNewServiceDate] = useState("");
  const [newServiceNotes, setNewServiceNotes] = useState("");

  const hap = () => { if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };

  const toggleChecklist = (id: string) => {
    hap();
    setChecklists(prev => prev.map(c => c.id === id ? { ...c, done: !c.done } : c));
  };

  const completedChecklists = checklists.filter(c => c.done).length;
  const upcomingServices = SERVICES.filter(s => !["completed", "cancelled"].includes(s.status));

  const VIEWS: { key: ConciergeView; label: string; icon: IconSymbolName }[] = [
    { key: "agenda", label: "Agenda", icon: "calendar" },
    { key: "governance", label: "Governança", icon: "checklist" },
    { key: "hospitality", label: "Hospitalidade", icon: "house.fill" },
  ];

  return (
    <ScreenContainer>
      {/* ── Header ── */}
      <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 }}>
        <View className="flex-row items-center justify-between mb-3">
          <View>
            <Text style={{ fontSize: 11, color: colors.gold, fontWeight: "700", letterSpacing: 1.5, textTransform: "uppercase" }}>
              Camada 03
            </Text>
            <Text style={{ fontSize: 22, fontWeight: "800", color: colors.foreground }}>Concierge</Text>
          </View>
          <TouchableOpacity
            onPress={() => { hap(); setShowNewService(true); }}
            style={{
              flexDirection: "row", alignItems: "center", gap: 6,
              backgroundColor: colors.gold, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8,
            }}
          >
            <IconSymbol name="plus" size={14} color="#fff" />
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Serviço</Text>
          </TouchableOpacity>
        </View>

        {/* KPIs */}
        <View className="flex-row gap-3">
          {[
            { label: "Esta semana", value: `${upcomingServices.length}`, sub: "serviços", color: colors.gold },
            { label: "Checklists", value: `${completedChecklists}/${checklists.length}`, sub: "concluídos", color: "#059669" },
            { label: "Próximo", value: "Amanhã", sub: "Chef privativo", color: "#0EA5E9" },
          ].map((kpi) => (
            <View key={kpi.label} style={{
              flex: 1, backgroundColor: `${kpi.color}12`, borderRadius: 12, padding: 10,
              borderWidth: 1, borderColor: `${kpi.color}25`, alignItems: "center",
            }}>
              <Text style={{ fontSize: 16, fontWeight: "800", color: kpi.color }}>{kpi.value}</Text>
              <Text style={{ fontSize: 10, fontWeight: "600", color: colors.foreground }}>{kpi.label}</Text>
              <Text style={{ fontSize: 9, color: colors.muted }}>{kpi.sub}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── View Switcher ── */}
      <View style={{
        flexDirection: "row", marginHorizontal: 24, marginBottom: 16,
        backgroundColor: colors.surface, borderRadius: 14, padding: 4,
        borderWidth: 1, borderColor: colors.border,
      }}>
        {VIEWS.map((view) => (
          <TouchableOpacity
            key={view.key}
            onPress={() => { hap(); setActiveView(view.key); }}
            style={{
              flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
              gap: 5, paddingVertical: 8, borderRadius: 10,
              backgroundColor: activeView === view.key ? colors.gold : "transparent",
            }}
          >
            <IconSymbol name={view.icon} size={13} color={activeView === view.key ? "#fff" : colors.muted} />
            <Text style={{
              fontSize: 11, fontWeight: "700",
              color: activeView === view.key ? "#fff" : colors.muted,
            }}>
              {view.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>

        {/* ══ AGENDA VIEW ══ */}
        {activeView === "agenda" && (
          <View style={{ paddingHorizontal: 24 }}>
            {/* Anticipation banner */}
            <View style={{
              backgroundColor: `${colors.gold}12`, borderRadius: 14, padding: 14,
              borderWidth: 1, borderColor: `${colors.gold}30`, marginBottom: 16,
              flexDirection: "row", alignItems: "center", gap: 10,
            }}>
              <IconSymbol name="wand.and.stars" size={18} color={colors.gold} />
              <View className="flex-1">
                <Text style={{ fontSize: 13, fontWeight: "700", color: colors.gold }}>Antecipação de Necessidades</Text>
                <Text style={{ fontSize: 12, color: colors.foreground }}>
                  Com base no seu padrão, preparamos uma limpeza especial para sexta-feira antes do jantar.
                </Text>
              </View>
            </View>

            {SERVICES.map((service) => {
              const catColor = CATEGORY_COLORS[service.category];
              const statusCfg = SERVICE_STATUS_CFG[service.status];
              const isCompleted = service.status === "completed";

              return (
                <TouchableOpacity
                  key={service.id}
                  onPress={() => { hap(); setSelectedService(service); }}
                  style={{
                    backgroundColor: isCompleted ? `${colors.surface}80` : colors.surface,
                    borderRadius: 16, padding: 16, marginBottom: 10,
                    borderWidth: 1, borderColor: isCompleted ? colors.border : colors.border,
                    opacity: isCompleted ? 0.7 : 1,
                    borderLeftWidth: 3, borderLeftColor: catColor,
                  }}
                  activeOpacity={0.75}
                >
                  <View className="flex-row items-start">
                    <View style={{
                      width: 42, height: 42, borderRadius: 12, marginRight: 12,
                      backgroundColor: `${catColor}18`, alignItems: "center", justifyContent: "center",
                    }}>
                      <IconSymbol name={service.icon} size={20} color={catColor} />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center justify-between mb-1">
                        <Text style={{
                          fontSize: 14, fontWeight: "700", color: colors.foreground,
                          flex: 1, marginRight: 8,
                          textDecorationLine: isCompleted ? "line-through" : "none",
                        }}>
                          {service.title}
                        </Text>
                        <View style={{
                          backgroundColor: statusCfg.bg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8,
                        }}>
                          <Text style={{ fontSize: 10, fontWeight: "700", color: statusCfg.color }}>{statusCfg.label}</Text>
                        </View>
                      </View>

                      <View className="flex-row items-center gap-3">
                        <View className="flex-row items-center gap-1">
                          <IconSymbol name="calendar" size={11} color={colors.muted} />
                          <Text style={{ fontSize: 11, color: colors.muted }}>
                            {service.date}{service.time ? ` • ${service.time}` : ""}
                          </Text>
                        </View>
                        {service.guests && (
                          <View className="flex-row items-center gap-1">
                            <IconSymbol name="person.2.fill" size={11} color={colors.muted} />
                            <Text style={{ fontSize: 11, color: colors.muted }}>{service.guests} pessoas</Text>
                          </View>
                        )}
                      </View>

                      {service.provider && (
                        <View className="flex-row items-center gap-1 mt-1">
                          <IconSymbol name="person.fill" size={11} color={colors.muted} />
                          <Text style={{ fontSize: 11, color: colors.muted }}>{service.provider}</Text>
                        </View>
                      )}

                      {service.price && (
                        <View className="flex-row items-center justify-between mt-2">
                          <Text style={{ fontSize: 11, color: catColor, fontWeight: "700" }}>{service.price}</Text>
                          <Text style={{ fontSize: 11, color: colors.muted }}>{service.categoryLabel}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ══ GOVERNANCE VIEW ══ */}
        {activeView === "governance" && (
          <View style={{ paddingHorizontal: 24 }}>
            {/* Progress bar */}
            <View style={{
              backgroundColor: colors.surface, borderRadius: 16, padding: 16,
              borderWidth: 1, borderColor: colors.border, marginBottom: 16,
            }}>
              <View className="flex-row items-center justify-between mb-2">
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>Checklist Diário da Casa</Text>
                <Text style={{ fontSize: 13, fontWeight: "800", color: colors.gold }}>
                  {completedChecklists}/{checklists.length}
                </Text>
              </View>
              <View style={{ height: 6, borderRadius: 6, backgroundColor: `${colors.gold}20` }}>
                <View style={{
                  height: 6, borderRadius: 6, backgroundColor: colors.gold,
                  width: `${(completedChecklists / checklists.length) * 100}%`,
                }} />
              </View>
              <Text style={{ fontSize: 11, color: colors.muted, marginTop: 6 }}>
                {checklists.length - completedChecklists} itens pendentes para hoje
              </Text>
            </View>

            {/* Checklist items grouped by category */}
            {Array.from(new Set(checklists.map(c => c.category))).map((cat) => {
              const catItems = checklists.filter(c => c.category === cat);
              return (
                <View key={cat} style={{ marginBottom: 16 }}>
                  <Text style={{
                    fontSize: 11, fontWeight: "700", color: colors.muted,
                    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8,
                  }}>
                    {cat}
                  </Text>
                  {catItems.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => toggleChecklist(item.id)}
                      style={{
                        flexDirection: "row", alignItems: "center",
                        backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 6,
                        borderWidth: 1, borderColor: item.done ? `${colors.gold}30` : colors.border,
                        opacity: item.done ? 0.8 : 1,
                      }}
                      activeOpacity={0.75}
                    >
                      <View style={{
                        width: 24, height: 24, borderRadius: 12, marginRight: 12,
                        backgroundColor: item.done ? `${colors.gold}20` : "transparent",
                        borderWidth: 2, borderColor: item.done ? colors.gold : colors.border,
                        alignItems: "center", justifyContent: "center",
                      }}>
                        {item.done && <IconSymbol name="checkmark" size={12} color={colors.gold} />}
                      </View>
                      <Text style={{
                        flex: 1, fontSize: 13, color: item.done ? colors.muted : colors.foreground,
                        textDecorationLine: item.done ? "line-through" : "none",
                      }}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              );
            })}

            {/* Routines */}
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
              Rotinas da Casa
            </Text>
            {ROUTINES.map((routine) => (
              <View key={routine.id} style={{
                flexDirection: "row", alignItems: "center",
                backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 8,
                borderWidth: 1, borderColor: colors.border,
              }}>
                <View style={{
                  width: 38, height: 38, borderRadius: 10, marginRight: 12,
                  backgroundColor: `${routine.color}18`, alignItems: "center", justifyContent: "center",
                }}>
                  <IconSymbol name={routine.icon as IconSymbolName} size={18} color={routine.color} />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{routine.title}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>Próxima: {routine.nextDue}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <View style={{
                    backgroundColor: `${routine.color}18`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
                  }}>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: routine.color }}>{routine.frequency}</Text>
                  </View>
                  <Text style={{ fontSize: 10, color: colors.muted, marginTop: 2 }}>Último: {routine.lastDone}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ══ HOSPITALITY VIEW ══ */}
        {activeView === "hospitality" && (
          <View style={{ paddingHorizontal: 24 }}>
            <View style={{
              backgroundColor: `${colors.gold}10`, borderRadius: 14, padding: 16, marginBottom: 16,
              borderWidth: 1, borderColor: `${colors.gold}30`,
            }}>
              <Text style={{ fontSize: 14, fontWeight: "700", color: colors.gold, marginBottom: 4 }}>
                Gestão de Hospitalidade Premium
              </Text>
              <Text style={{ fontSize: 12, color: colors.foreground, lineHeight: 18 }}>
                Solicite qualquer serviço especial para seus convidados. Nossa equipe cuida de cada detalhe com discrição e excelência.
              </Text>
            </View>

            {/* Quick hospitality requests */}
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
              Solicitar Agora
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
              {HOSPITALITY.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => { hap(); setSelectedHospitality(item); }}
                  style={{
                    width: "47%", backgroundColor: colors.surface, borderRadius: 16, padding: 16,
                    borderWidth: 1, borderColor: colors.border,
                  }}
                  activeOpacity={0.75}
                >
                  <View style={{
                    width: 40, height: 40, borderRadius: 20, marginBottom: 10,
                    backgroundColor: `${colors.gold}18`, alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name={item.icon} size={20} color={colors.gold} />
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
                    {item.title}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.muted, lineHeight: 15 }} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <View className="flex-row items-center gap-1 mt-8px">
                    <IconSymbol name="clock.fill" size={11} color={colors.gold} />
                    <Text style={{ fontSize: 11, color: colors.gold, fontWeight: "600" }}>ETA: {item.eta}</Text>
                  </View>
                </TouchableOpacity>
              ))}

              {/* Custom request */}
              <TouchableOpacity
                onPress={() => { hap(); setShowNewService(true); }}
                style={{
                  width: "47%", borderRadius: 16, padding: 16, alignItems: "center", justifyContent: "center",
                  borderWidth: 2, borderColor: colors.border, borderStyle: "dashed", minHeight: 160,
                }}
                activeOpacity={0.75}
              >
                <IconSymbol name="plus.circle.fill" size={28} color={colors.gold} />
                <Text style={{ fontSize: 12, fontWeight: "600", color: colors.gold, marginTop: 8, textAlign: "center" }}>
                  Solicitação personalizada
                </Text>
              </TouchableOpacity>
            </View>

            {/* Premium services catalog */}
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
              Catálogo de Serviços Premium
            </Text>
            {[
              { title: "Curadoria de vinhos", desc: "Seleção personalizada com sommelier certificado", icon: "wineglass.fill" as IconSymbolName, eta: "48h" },
              { title: "Decoração floral mensal", desc: "Arranjos sazonais para todos os ambientes", icon: "camera.macro" as IconSymbolName, eta: "24h" },
              { title: "Personal shopper", desc: "Compras de luxo com discrição total", icon: "bag.fill" as IconSymbolName, eta: "Sob consulta" },
              { title: "Concierge de viagem VIP", desc: "Roteiros exclusivos, hotéis e experiências únicas", icon: "airplane" as IconSymbolName, eta: "72h" },
            ].map((item, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => { hap(); Alert.alert(item.title, item.desc + "\n\nETA: " + item.eta + "\n\nEntre em contato para orçamento personalizado."); }}
                style={{
                  flexDirection: "row", alignItems: "center",
                  backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 8,
                  borderWidth: 1, borderColor: colors.border,
                }}
                activeOpacity={0.75}
              >
                <View style={{
                  width: 40, height: 40, borderRadius: 10, marginRight: 12,
                  backgroundColor: `${colors.gold}15`, alignItems: "center", justifyContent: "center",
                }}>
                  <IconSymbol name={item.icon} size={19} color={colors.gold} />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{item.title}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>{item.desc}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <View style={{
                    backgroundColor: `${colors.gold}18`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
                  }}>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: colors.gold }}>ETA: {item.eta}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* ── Service Detail Modal ── */}
      <Modal visible={!!selectedService} transparent animationType="slide" onRequestClose={() => setSelectedService(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24,
          }}>
            {selectedService && (
              <>
                <View className="flex-row items-start justify-between mb-5">
                  <View className="flex-1">
                    <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground }}>{selectedService.title}</Text>
                    <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>{selectedService.categoryLabel}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedService(null)} style={{
                    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name="xmark" size={16} color={colors.muted} />
                  </TouchableOpacity>
                </View>
                {[
                  { label: "Data e hora", value: `${selectedService.date}${selectedService.time ? ` às ${selectedService.time}` : ""}` },
                  { label: "Fornecedor", value: selectedService.provider || "A definir" },
                  ...(selectedService.guests ? [{ label: "Convidados", value: `${selectedService.guests} pessoas` }] : []),
                  ...(selectedService.price ? [{ label: "Valor", value: selectedService.price }] : []),
                  ...(selectedService.notes ? [{ label: "Observações", value: selectedService.notes }] : []),
                ].map((item, i) => (
                  <View key={i} style={{ marginBottom: 12 }}>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8 }}>
                      {item.label}
                    </Text>
                    <Text style={{ fontSize: 14, color: colors.foreground, marginTop: 2 }}>{item.value}</Text>
                  </View>
                ))}
                {selectedService.status !== "completed" && (
                  <View className="flex-row gap-3 mt-4">
                    <TouchableOpacity style={{
                      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                      gap: 6, backgroundColor: colors.gold, borderRadius: 12, paddingVertical: 13,
                    }}>
                      <IconSymbol name="pencil" size={14} color="#fff" />
                      <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{
                      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
                      gap: 6, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 13,
                      borderWidth: 1, borderColor: colors.border,
                    }}>
                      <IconSymbol name="xmark.circle.fill" size={14} color={colors.error} />
                      <Text style={{ fontSize: 13, fontWeight: "700", color: colors.error }}>Cancelar</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Hospitality Request Modal ── */}
      <Modal visible={!!selectedHospitality} transparent animationType="slide" onRequestClose={() => setSelectedHospitality(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24,
          }}>
            {selectedHospitality && (
              <>
                <View className="flex-row items-start justify-between mb-5">
                  <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground, flex: 1 }}>
                    {selectedHospitality.title}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedHospitality(null)} style={{
                    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <IconSymbol name="xmark" size={16} color={colors.muted} />
                  </TouchableOpacity>
                </View>
                <Text style={{ fontSize: 14, color: colors.muted, marginBottom: 16, lineHeight: 20 }}>
                  {selectedHospitality.description}
                </Text>
                <View style={{
                  backgroundColor: `${colors.gold}12`, borderRadius: 12, padding: 12, marginBottom: 20,
                  flexDirection: "row", alignItems: "center", gap: 8,
                }}>
                  <IconSymbol name="clock.fill" size={16} color={colors.gold} />
                  <Text style={{ fontSize: 13, color: colors.foreground }}>
                    Tempo estimado de preparação: <Text style={{ fontWeight: "700", color: colors.gold }}>{selectedHospitality.eta}</Text>
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    hap();
                    setSelectedHospitality(null);
                    Alert.alert("Solicitação enviada!", `Nossa equipe foi notificada e preparará ${selectedHospitality.title} para você.`);
                  }}
                  style={{
                    flexDirection: "row", alignItems: "center", justifyContent: "center",
                    gap: 8, backgroundColor: colors.gold, borderRadius: 12, paddingVertical: 14,
                  }}
                >
                  <IconSymbol name="paperplane.fill" size={16} color="#fff" />
                  <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Solicitar Agora</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ── New Service Modal ── */}
      <Modal visible={showNewService} transparent animationType="slide" onRequestClose={() => setShowNewService(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
          <View style={{
            backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24,
          }}>
            <View className="flex-row items-center justify-between mb-5">
              <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground }}>Solicitar Serviço</Text>
              <TouchableOpacity onPress={() => setShowNewService(false)} style={{
                width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface,
                alignItems: "center", justifyContent: "center",
              }}>
                <IconSymbol name="xmark" size={16} color={colors.muted} />
              </TouchableOpacity>
            </View>

            {[
              { label: "Descrição do serviço", value: newServiceTitle, setter: setNewServiceTitle, placeholder: "Ex: Chef privativo para 8 pessoas..." },
              { label: "Data e hora desejada", value: newServiceDate, setter: setNewServiceDate, placeholder: "Ex: 20 Jun às 19:00" },
              { label: "Observações e preferências", value: newServiceNotes, setter: setNewServiceNotes, placeholder: "Restrições alimentares, preferências, etc..." },
            ].map((field, i) => (
              <View key={i} style={{ marginBottom: 14 }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>
                  {field.label}
                </Text>
                <TextInput
                  value={field.value}
                  onChangeText={field.setter}
                  placeholder={field.placeholder}
                  placeholderTextColor={colors.muted}
                  multiline={i === 2}
                  numberOfLines={i === 2 ? 3 : 1}
                  style={{
                    backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1,
                    borderColor: colors.border, padding: 12, fontSize: 14, color: colors.foreground,
                    textAlignVertical: i === 2 ? "top" : "auto",
                    minHeight: i === 2 ? 80 : undefined,
                  }}
                />
              </View>
            ))}

            <TouchableOpacity
              onPress={() => {
                hap();
                if (!newServiceTitle.trim()) { Alert.alert("Descreva o serviço"); return; }
                setShowNewService(false);
                setNewServiceTitle(""); setNewServiceDate(""); setNewServiceNotes("");
                Alert.alert("Solicitação enviada!", "Nosso concierge entrará em contato em breve para confirmar os detalhes.");
              }}
              style={{
                flexDirection: "row", alignItems: "center", justifyContent: "center",
                gap: 8, backgroundColor: colors.gold, borderRadius: 12, paddingVertical: 14,
              }}
            >
              <IconSymbol name="paperplane.fill" size={16} color="#fff" />
              <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Enviar Solicitação</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
