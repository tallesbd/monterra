/**
 * Monterra Assistente IA — Chatbot Inteligente do Imóvel
 * Respostas sobre garantias, manutenções, histórico técnico e recomendações proativas
 */
import {
  ScrollView, Text, View, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
  Animated, ActivityIndicator,
} from "react-native";
import { useState, useRef, useEffect, useCallback } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { MonterraLogotype } from "@/components/monterra-logo";

// ─── Types ───────────────────────────────────────────────
interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  sources?: string[];
  category?: "warranty" | "maintenance" | "ticket" | "concierge" | "general";
  actions?: QuickAction[];
}

interface QuickAction {
  id: string;
  label: string;
  icon: IconSymbolName;
  prompt: string;
  category: ChatMessage["category"];
}

// ─── Knowledge Base (Propriedade Simulada) ───────────────
const PROPERTY_KB = {
  warranties: [
    { system: "Impermeabilização", status: "expirando em 12 dias", supplier: "HidroTech Premium", endDate: "Jun 2026", nda: true },
    { system: "Climatização HVAC", status: "ativa", supplier: "Carrier Gold Partner", endDate: "Jan 2029", daysLeft: 975 },
    { system: "Elétrica estrutural", status: "ativa", supplier: "Siemens Certificado", endDate: "Mar 2028", daysLeft: 668 },
    { system: "Hidráulica/Piscina", status: "EXPIRADA há 180 dias", supplier: "AquaLux Services", renewalUrgency: "alta" },
    { system: "Revestimentos/Mármores", status: "ativa", supplier: "Casagrande Mármores", endDate: "Jul 2028", daysLeft: 762 },
    { system: "Automação Smart Home", status: "ativa", supplier: "Control4 Premium", endDate: "Fev 2027", daysLeft: 628 },
    { system: "Estrutura/Fundação", status: "ativa (decenal)", supplier: "Monterra Engenharia", endDate: "Jan 2033", daysLeft: 2420 },
  ],
  maintenances: [
    { task: "Revisão HVAC — Filtros", status: "ATRASADA", daysOverdue: 0, priority: "urgente" },
    { task: "Inspeção impermeabilização", date: "Em 3 dias", priority: "alta" },
    { task: "Limpeza automação", date: "Em 12 dias" },
    { task: "Polimento mármores", date: "Em 28 dias" },
  ],
  tickets: [
    { id: "T1", title: "HVAC Zona Norte — +3°C desvio", status: "ESCALADO", sla: "Platinum", elapsedPct: 80 },
    { id: "T2", title: "Portão eletrônico — sensor falho", status: "EM ANDAMENTO", sla: "Gold" },
    { id: "T3", title: "Bomba piscina — ruído", status: "ABERTO" },
  ],
  property: {
    name: "Residência Morumbi — Unidade 1201",
    area: "1.840 m²",
    builder: "Monterra Engenharia",
    delivery: "Janeiro 2023",
    manager: "Renata Cavalcanti",
    phone: "(11) 99800-0000",
    totalWarrantyValue: "R$ 3,72 milhões",
  },
};

// ─── AI Response Engine ───────────────────────────────────
async function generateAIResponse(userMessage: string): Promise<Partial<ChatMessage>> {
  const msg = userMessage.toLowerCase();

  // Impermeabilização / garantia crítica
  if (msg.includes("impermeabiliz") || msg.includes("hidrotech") || msg.includes("cobertura")) {
    return {
      content: `🔴 **Atenção — Garantia Crítica**\n\nA garantia de **Impermeabilização** (cobertura e terraços) com a **HidroTech Premium** vence em **apenas 12 dias** (Jun 2026).\n\n**Ação recomendada imediata:**\n• Agendar inspeção técnica antes do vencimento\n• Registrar o estado atual das membranas de impermeabilização\n• Solicitar proposta de renovação com protocolo NDA ativo\n\n📋 Valor coberto: R$ 48.000 · Protocolo NDA ativo\n\n**Gerente Renata** pode acionar o fornecedor hoje. Deseja que eu envie a notificação?`,
      category: "warranty",
      sources: ["Codex — Garantia W01", "HidroTech Premium NDA"],
      actions: [
        { id: "a1", label: "Agendar inspeção", icon: "calendar", prompt: "Agendar inspeção de impermeabilização urgente antes de 12 dias", category: "warranty" },
        { id: "a2", label: "Contatar Gerente", icon: "phone.fill", prompt: "Como entrar em contato com a Renata Cavalcanti agora?", category: "general" },
      ],
    };
  }

  // Manutenções
  if (msg.includes("manutenção") || msg.includes("manutencao") || msg.includes("preventiva") || msg.includes("próxima")) {
    return {
      content: `📅 **Agenda de Manutenções — Status Atual**\n\n🔴 **URGENTE:**\n• Revisão HVAC (filtros e gás) — **ATRASADA** · Carrier Gold Partner\n\n🟡 **PRÓXIMAS:**\n• Inspeção impermeabilização — **Em 3 dias**\n• Limpeza automação — **Em 12 dias** (R$ 2.400)\n• Polimento mármores — **Em 28 dias** (R$ 4.800)\n• Inspeção elétrica — **Em 45 dias** (R$ 1.950)\n\n**💡 Recomendação IA:** A revisão HVAC atrasada pode comprometer a garantia com a Carrier e está diretamente ligada ao **Ticket T1** (desvio de temperatura na Zona Norte). Priorize hoje.`,
      category: "maintenance",
      sources: ["Calendário Preventivo — Codex", "Ticket Custos T1"],
      actions: [
        { id: "a1", label: "Ver Codex", icon: "calendar", prompt: "Mostrar calendário completo de manutenções", category: "maintenance" },
        { id: "a2", label: "Ticket HVAC", icon: "wrench.and.screwdriver.fill", prompt: "Qual o status do ticket do HVAC Zona Norte?", category: "ticket" },
      ],
    };
  }

  // Tickets / assistência
  if (msg.includes("ticket") || msg.includes("chamado") || msg.includes("assistência") || msg.includes("problema") || msg.includes("hvac")) {
    return {
      content: `🔧 **Tickets Abertos — Monterra Custos**\n\n🔴 **T1 — HVAC Zona Norte** *(ESCALADO)*\nDesvio de +3°C — SLA Platinum 80% consumido\nRicardo Monteiro (Carrier) a caminho · ETA 11h30\n\n🟡 **T2 — Portão Eletrônico** *(EM ANDAMENTO)*\nSensor de fechamento com falha intermitente\nPeça de reposição em trânsito · Instalação hoje 14h\n\n🟢 **T3 — Bomba Piscina** *(ABERTO)*\nRuído excessivo reportado · Aguardando alocação\n\n**💡 Recomendação IA:** O ticket T1 está com SLA crítico. A revisão HVAC atrasada do calendário preventivo provavelmente causou o desvio — considere vinculá-los para o relatório de garantia.`,
      category: "ticket",
      sources: ["Custos — Tickets Ativos"],
      actions: [
        { id: "a1", label: "Acionar emergência", icon: "phone.fill", prompt: "Como acionar o suporte de emergência 24/7 do Custos?", category: "ticket" },
      ],
    };
  }

  // Histórico técnico
  if (msg.includes("histórico") || msg.includes("dossiê") || msg.includes("as-built") || msg.includes("documento")) {
    return {
      content: `📁 **Dossiê Técnico — Residência Morumbi 1201**\n\nDocumentos disponíveis no **Monterra Codex**:\n\n• **As-Built Completo** — Plantas executivas (48,2 MB) *(NDA)*\n• **Manual do Proprietário** — Edificação completa (12,7 MB)\n• **Certificado ABNT NBR 15575** — Desempenho estrutural\n• **Laudo Técnico** — Sistema elétrico (Mar 2025)\n• **Memorial Descritivo** — Acabamentos premium\n• **Relatório Impermeabilização** *(NDA — Confidencial)*\n\n**Imóvel:** ${PROPERTY_KB.property.name}\n**Área:** ${PROPERTY_KB.property.area} · **Entrega:** ${PROPERTY_KB.property.delivery}\n**Construtora:** ${PROPERTY_KB.property.builder}\n\n💡 Posso gerar um **relatório consolidado** do estado atual do imóvel. Deseja?`,
      category: "general",
      sources: ["Dossiê Técnico — Codex"],
      actions: [
        { id: "a1", label: "Gerar relatório", icon: "doc.text.fill", prompt: "Gere um relatório do estado atual do imóvel", category: "general" },
      ],
    };
  }

  // Garantias gerais
  if (msg.includes("garantia") || msg.includes("prazo") || msg.includes("venc")) {
    return {
      content: `🛡️ **Resumo das Garantias — ${PROPERTY_KB.property.name}**\n\n**Valor total coberto: ${PROPERTY_KB.property.totalWarrantyValue}**\n\n✅ **ATIVAS (5 garantias):**\n• Climatização HVAC — ${PROPERTY_KB.warranties[1].endDate} (975 dias)\n• Elétrica estrutural — ${PROPERTY_KB.warranties[2].endDate} (668 dias)\n• Revestimentos/Mármores — ${PROPERTY_KB.warranties[4].endDate} (762 dias)\n• Automação Smart Home — ${PROPERTY_KB.warranties[5].endDate} (628 dias)\n• Estrutura (decenal) — ${PROPERTY_KB.warranties[6].endDate} (2.420 dias)\n\n⚠️ **EXPIRANDO (1):**\n• Impermeabilização — **12 dias** 🔴\n\n❌ **EXPIRADA (1):**\n• Hidráulica/Piscina — Vencida há 180 dias\n\n💡 **Ação prioritária:** Renovar garantia da impermeabilização e da hidráulica esta semana.`,
      category: "warranty",
      sources: ["Codex — Todas as Garantias"],
      actions: [
        { id: "a1", label: "Ver imperm.", icon: "drop.fill", prompt: "Detalhes da garantia de impermeabilização expirando", category: "warranty" },
        { id: "a2", label: "Ver piscina", icon: "drop.circle.fill", prompt: "O que fazer com a garantia da piscina que expirou?", category: "warranty" },
      ],
    };
  }

  // Piscina
  if (msg.includes("piscina") || msg.includes("spa") || msg.includes("aqualux")) {
    return {
      content: `🏊 **Piscina e Spa — Análise Completa**\n\n**⚠️ Situação crítica em dois sistemas:**\n\n1. **Garantia AquaLux Services** — Expirada há 180 dias\n   • Cobertura perdida: bombas, filtros, tratamento de água\n   • Protocolo NDA estava ativo\n   • **Ação:** Solicitar nova cotação e contrato\n\n2. **Ticket T3 aberto** — Bomba de recirculação com ruído\n   • Status: Aguardando técnico\n   • Risco: Sem garantia ativa, reparo será pago pelo proprietário\n\n3. **pH da piscina** — Monitor 24/7 detectou **pH 6.4** (abaixo do normal 7.2–7.8)\n   • Alerta crítico ativo no painel de monitoramento\n\n💡 **Recomendação:** Acionar AquaLux para visita esta semana — avaliar renovação de contrato e corrigir pH antes do próximo uso.`,
      category: "warranty",
      sources: ["Custos — Monitor pH", "Codex — Garantia W04", "Custos — Ticket T3"],
      actions: [
        { id: "a1", label: "Ver ticket T3", icon: "wrench.and.screwdriver.fill", prompt: "Detalhes do ticket da bomba da piscina", category: "ticket" },
      ],
    };
  }

  // Concierge
  if (msg.includes("concierge") || msg.includes("agenda") || msg.includes("serviço") || msg.includes("limpeza") || msg.includes("chef")) {
    return {
      content: `🌟 **Monterra Privatum — Agenda de Serviços**\n\n**Esta semana:**\n• ✅ Limpeza técnica — Amanhã, 09h (Clean Prestige SP · R$ 2.800)\n• ✅ Jardinagem — Quinta-feira, 08h (Verde Nobre · R$ 1.200)\n• 🟡 Chef em domicílio — Sábado, 19h30 (Chef Paulo · R$ 4.500)\n   *Cardápio mediterrâneo · 12 convidados · Sem glúten confirmado*\n• ✅ Massagem casal — Domingo, 11h (Vitale Spa · R$ 1.800)\n\n**Hoje — Chegada prevista:** Proprietário + família às 17h\n👤 **Gerente Renata** confirmada para recepção\n\n💡 Quer que eu envie o briefing completo do jantar de sábado para o Chef Paulo?`,
      category: "concierge",
      sources: ["Privatum — Agenda", "Privatum — Hospitalidade"],
      actions: [
        { id: "a1", label: "Ver Privatum", icon: "star.fill", prompt: "Mostrar todas as solicitações de hospitalidade da semana", category: "concierge" },
      ],
    };
  }

  // Relatório geral
  if (msg.includes("relatório") || msg.includes("relatorio") || msg.includes("resumo") || msg.includes("estado")) {
    return {
      content: `📊 **Relatório Executivo — ${new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}**\n\n**${PROPERTY_KB.property.name}**\n\n🔴 **ATENÇÃO IMEDIATA:**\n• Garantia impermeabilização vence em 12 dias\n• Ticket HVAC com SLA 80% consumido\n• pH piscina abaixo do normal (6.4)\n\n🟡 **ESTA SEMANA:**\n• Revisão HVAC atrasada — agendar hoje\n• Inspeção impermeabilização — Em 3 dias\n• Chegada proprietário — Hoje 17h\n\n✅ **STATUS GERAL:**\n• Garantias ativas: 5/7 (${PROPERTY_KB.property.totalWarrantyValue} cobertos)\n• Tickets abertos: 3 (1 escalado)\n• Serviços confirmados: 4 esta semana\n• NPS do imóvel: 94\n\n**Gerente:** ${PROPERTY_KB.property.manager} · ${PROPERTY_KB.property.phone}`,
      category: "general",
      sources: ["Codex", "Custos", "Privatum"],
    };
  }

  // Manager / contato
  if (msg.includes("gerente") || msg.includes("renata") || msg.includes("contato") || msg.includes("telefone")) {
    return {
      content: `👤 **Gerente Dedicado — Monterra**\n\n**Renata Cavalcanti**\nGerente Patrimonial · Residência Morumbi 1201\n\n📞 ${PROPERTY_KB.property.phone}\n💬 WhatsApp disponível\n📧 renata@monterra.com.br\n\n**Disponibilidade:** 24/7 para emergências\n**Resposta garantida:** 15 minutos em horário comercial · 30 min após horas\n\n**Protocolos ativos:**\n• SLA Platinum — Acionamento direto para tickets críticos\n• Protocolo NDA — Para comunicações com fornecedores credenciados\n• Chegada de hoje às 17h — Renata confirmada para recepção presencial\n\nPosso te conectar com ela agora pelo WhatsApp?`,
      category: "general",
      sources: ["Perfil — Gerente Dedicado"],
      actions: [
        { id: "a1", label: "WhatsApp", icon: "message.fill", prompt: "Abrir conversa no WhatsApp com Renata", category: "general" },
      ],
    };
  }

  // Sobre Monterra
  if (msg.includes("monterra") || msg.includes("o que é") || msg.includes("como funciona") || msg.includes("plataforma")) {
    return {
      content: `🏔️ **Sobre a Monterra**\n\n*"Onde a obra termina, o patrimônio começa."*\n\nA Monterra é a plataforma de **custódia patrimonial pós-obra** para imóveis premium no Brasil.\n\n**Seus 3 produtos:**\n\n📚 **Codex** — Manual Vivo\nGarantias, manutenções preventivas e dossiê técnico completo do seu imóvel.\n\n🔧 **Custos** — Assistência White-Glove\nTickets com SLA Platinum, rede credenciada NDA e monitoramento 24/7.\n\n⭐ **Privatum** — Concierge Residencial\nServiços exclusivos, governança do imóvel e gestão de hospitalidade.\n\n🤖 **Assistente IA** — Sou eu!\nChatbot inteligente integrado a todos os dados do seu imóvel.\n\n**Tração:** 6 construtoras · 428 unidades · R$ 2,1M ARR · 94% NPS`,
      category: "general",
    };
  }

  // Default inteligente
  const defaultResponses = [
    {
      content: `🤖 **Assistente Monterra**\n\nEntendi sua pergunta! Com base nos dados do seu imóvel, posso te ajudar com:\n\n• **Garantias** — Status, prazos e coberturas\n• **Manutenções** — Calendário preventivo e histórico\n• **Tickets** — Acompanhamento de chamados técnicos\n• **Concierge** — Agenda de serviços e hospitalidade\n• **Documentos** — Dossiê técnico e relatórios\n• **Contatos** — Gerente dedicado e fornecedores\n\nO que você gostaria de saber especificamente?`,
      category: "general" as const,
      actions: [
        { id: "a1", label: "Resumo do imóvel", icon: "doc.text.fill" as IconSymbolName, prompt: "Me dê um resumo executivo do estado atual do imóvel", category: "general" as const },
        { id: "a2", label: "Alertas críticos", icon: "exclamationmark.triangle.fill" as IconSymbolName, prompt: "Quais são os alertas mais críticos do meu imóvel agora?", category: "warranty" as const },
      ],
    },
  ];

  return defaultResponses[0];
}

// ─── Quick Prompts ────────────────────────────────────────
const QUICK_PROMPTS: QuickAction[] = [
  { id: "q1", label: "Garantias ativas", icon: "shield.fill", prompt: "Quais garantias estão ativas e expirando?", category: "warranty" },
  { id: "q2", label: "Próximas manutenções", icon: "calendar", prompt: "Quais são as próximas manutenções agendadas?", category: "maintenance" },
  { id: "q3", label: "Tickets abertos", icon: "wrench.and.screwdriver.fill", prompt: "Quais tickets estão abertos agora?", category: "ticket" },
  { id: "q4", label: "Agenda esta semana", icon: "star.fill", prompt: "O que está na agenda de serviços esta semana?", category: "concierge" },
  { id: "q5", label: "Relatório executivo", icon: "doc.text.fill", prompt: "Gere um relatório executivo do estado atual do imóvel", category: "general" },
  { id: "q6", label: "Piscina e Spa", icon: "drop.circle.fill", prompt: "Qual é o status da piscina e spa?", category: "warranty" },
];

// ─── Category Badge ───────────────────────────────────────
function CategoryBadge({ category, colors }: { category?: ChatMessage["category"]; colors: ReturnType<typeof useColors> }) {
  if (!category) return null;
  const config = {
    warranty: { label: "CODEX", color: colors.primary },
    maintenance: { label: "MANUTENÇÃO", color: colors.success },
    ticket: { label: "CUSTOS", color: colors.gold },
    concierge: { label: "PRIVATUM", color: colors.earth },
    general: { label: "GERAL", color: colors.muted },
  };
  const c = config[category];
  return (
    <View style={{
      backgroundColor: `${c.color}18`, paddingHorizontal: 6, paddingVertical: 2,
      borderRadius: 6, alignSelf: "flex-start", marginBottom: 6,
    }}>
      <Text style={{ fontSize: 9, fontWeight: "800", color: c.color, letterSpacing: 0.5 }}>{c.label}</Text>
    </View>
  );
}

// ─── Message Bubble ────────────────────────────────────────
function MessageBubble({ msg, colors }: { msg: ChatMessage; colors: ReturnType<typeof useColors> }) {
  const isUser = msg.role === "user";

  return (
    <View style={{
      flexDirection: isUser ? "row-reverse" : "row",
      alignItems: "flex-end",
      marginBottom: 16,
      paddingHorizontal: 16,
    }}>
      {!isUser && (
        <View style={{
          width: 32, height: 32, borderRadius: 16,
          backgroundColor: `${colors.primary}20`, alignItems: "center", justifyContent: "center",
          marginRight: 8, flexShrink: 0,
        }}>
          <IconSymbol name="cpu.fill" size={16} color={colors.primary} />
        </View>
      )}
      <View style={{ maxWidth: "80%", flexShrink: 1 }}>
        {!isUser && <CategoryBadge category={msg.category} colors={colors} />}
        <View style={{
          backgroundColor: isUser ? colors.primary : colors.surface,
          borderRadius: isUser ? 18 : 16,
          borderBottomRightRadius: isUser ? 4 : 16,
          borderBottomLeftRadius: isUser ? 16 : 4,
          padding: 14,
          shadowColor: "#000",
          shadowOpacity: isUser ? 0 : 0.06,
          shadowRadius: 8,
          elevation: isUser ? 0 : 3,
        }}>
          <Text style={{
            fontSize: 14,
            color: isUser ? "#fff" : colors.foreground,
            lineHeight: 22,
          }}>
            {msg.content}
          </Text>
          {msg.sources && msg.sources.length > 0 && (
            <View style={{ marginTop: 8, borderTopWidth: 1, borderTopColor: `${colors.muted}20`, paddingTop: 8 }}>
              <Text style={{ fontSize: 10, color: colors.muted, marginBottom: 4 }}>Fontes:</Text>
              {msg.sources.map((s, i) => (
                <Text key={i} style={{ fontSize: 10, color: colors.accent, fontStyle: "italic" }}>• {s}</Text>
              ))}
            </View>
          )}
        </View>
        {/* Quick action buttons from AI */}
        {!isUser && msg.actions && msg.actions.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }} contentContainerStyle={{ gap: 6 }}>
            {msg.actions.map(action => (
              <TouchableOpacity
                key={action.id}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 5,
                  backgroundColor: `${colors.gold}15`, borderRadius: 10,
                  paddingHorizontal: 10, paddingVertical: 6,
                  borderWidth: 1, borderColor: `${colors.gold}30`,
                }}
                onPress={() => Haptics.selectionAsync()}
              >
                <IconSymbol name={action.icon} size={12} color={colors.gold} />
                <Text style={{ fontSize: 11, fontWeight: "700", color: colors.gold }}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        <Text style={{
          fontSize: 10, color: colors.muted, marginTop: 4,
          textAlign: isUser ? "right" : "left",
        }}>
          {msg.timestamp.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
    </View>
  );
}

// ─── Typing Indicator ─────────────────────────────────────
function TypingIndicator({ colors }: { colors: ReturnType<typeof useColors> }) {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ])
      ).start();

    animate(dot1, 0);
    animate(dot2, 200);
    animate(dot3, 400);
  }, []);

  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 16, marginBottom: 16 }}>
      <View style={{
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: `${colors.primary}20`, alignItems: "center", justifyContent: "center", marginRight: 8,
      }}>
        <IconSymbol name="cpu.fill" size={16} color={colors.primary} />
      </View>
      <View style={{
        backgroundColor: colors.surface, borderRadius: 16, borderBottomLeftRadius: 4,
        paddingHorizontal: 16, paddingVertical: 14,
        flexDirection: "row", alignItems: "center", gap: 4,
        shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
      }}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View key={i} style={{
            width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.primary,
            opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
            transform: [{ translateY: dot.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }],
          }} />
        ))}
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────
export default function AssistenteScreen() {
  const colors = useColors();
  const scrollRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Olá! Sou o **Assistente IA Monterra** 👋\n\nEstou integrado a todos os dados do seu imóvel:\n\n📚 **Codex** — 7 garantias · R$ 3,72M cobertos\n🔧 **Custos** — 3 tickets ativos · SLA Platinum\n⭐ **Privatum** — 4 serviços esta semana\n\n⚠️ **Atenção hoje:** Garantia de impermeabilização vence em **12 dias** e o pH da piscina está abaixo do normal (6.4).\n\nComo posso ajudá-lo?`,
      timestamp: new Date(),
      category: "general",
      actions: [
        { id: "w1", label: "Ver alertas", icon: "exclamationmark.triangle.fill", prompt: "Quais são os alertas mais críticos do meu imóvel?", category: "warranty" },
        { id: "w2", label: "Garantias", icon: "shield.fill", prompt: "Quais garantias estão ativas e expirando?", category: "warranty" },
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  const sendMessage = useCallback(async (text?: string) => {
    const msgText = (text ?? input).trim();
    if (!msgText) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInput("");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: msgText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    scrollToBottom();

    // Simulate AI thinking time
    const thinkTime = 800 + Math.random() * 1200;
    await new Promise(r => setTimeout(r, thinkTime));

    const aiResponse = await generateAIResponse(msgText);
    const assistantMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      content: aiResponse.content ?? "Como posso ajudar?",
      timestamp: new Date(),
      sources: aiResponse.sources,
      category: aiResponse.category,
      actions: aiResponse.actions,
    };

    setIsTyping(false);
    setMessages(prev => [...prev, assistantMsg]);
    scrollToBottom();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [input, scrollToBottom]);

  const clearChat = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setMessages([]);
    setIsTyping(false);
  }, []);

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}
      >
        {/* ── Header ── */}
        <View style={{
          flexDirection: "row", alignItems: "center", justifyContent: "space-between",
          paddingHorizontal: 20, paddingVertical: 14,
          borderBottomWidth: 1, borderBottomColor: colors.border,
          backgroundColor: colors.surface,
        }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{
              width: 40, height: 40, borderRadius: 20,
              backgroundColor: `${colors.primary}15`, alignItems: "center", justifyContent: "center",
            }}>
              <IconSymbol name="cpu.fill" size={20} color={colors.primary} />
            </View>
            <View>
              <Text style={{ fontSize: 16, fontWeight: "800", color: colors.foreground }}>
                Assistente IA
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success }} />
                <Text style={{ fontSize: 11, color: colors.success, fontWeight: "600" }}>
                  Online · Dados sincronizados
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity
            onPress={clearChat}
            style={{
              backgroundColor: `${colors.muted}18`, padding: 8, borderRadius: 10,
            }}
          >
            <IconSymbol name="arrow.counterclockwise" size={16} color={colors.muted} />
          </TouchableOpacity>
        </View>

        {/* ── Messages ── */}
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
        >
          {messages.map(msg => (
            <MessageBubble key={msg.id} msg={msg} colors={colors} />
          ))}
          {isTyping && <TypingIndicator colors={colors} />}
        </ScrollView>

        {/* ── Quick Prompts ── */}
        {messages.length <= 2 && (
          <View style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
            <Text style={{ fontSize: 11, color: colors.muted, paddingHorizontal: 16, marginBottom: 8, fontWeight: "600" }}>
              SUGESTÕES RÁPIDAS
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
              {QUICK_PROMPTS.map(qp => (
                <TouchableOpacity
                  key={qp.id}
                  onPress={() => sendMessage(qp.prompt)}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 6,
                    backgroundColor: colors.surface, borderRadius: 12,
                    paddingHorizontal: 12, paddingVertical: 8,
                    borderWidth: 1, borderColor: colors.border,
                    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 2,
                  }}
                >
                  <IconSymbol name={qp.icon} size={14} color={colors.primary} />
                  <Text style={{ fontSize: 12, fontWeight: "600", color: colors.foreground }}>
                    {qp.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── Input ── */}
        <View style={{
          flexDirection: "row", alignItems: "flex-end", gap: 8,
          padding: 12, paddingHorizontal: 16,
          borderTopWidth: 1, borderTopColor: colors.border,
          backgroundColor: colors.surface,
        }}>
          <View style={{
            flex: 1, backgroundColor: colors.background,
            borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10,
            borderWidth: 1, borderColor: colors.border,
            maxHeight: 120,
          }}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Pergunte sobre seu imóvel..."
              placeholderTextColor={colors.muted}
              style={{ fontSize: 14, color: colors.foreground, lineHeight: 20 }}
              multiline
              onSubmitEditing={() => sendMessage()}
              blurOnSubmit={false}
              returnKeyType="send"
            />
          </View>
          <TouchableOpacity
            onPress={() => sendMessage()}
            disabled={!input.trim() || isTyping}
            style={{
              width: 46, height: 46, borderRadius: 23,
              backgroundColor: input.trim() && !isTyping ? colors.primary : `${colors.muted}30`,
              alignItems: "center", justifyContent: "center",
              shadowColor: colors.primary,
              shadowOpacity: input.trim() && !isTyping ? 0.4 : 0,
              shadowRadius: 8, elevation: input.trim() && !isTyping ? 4 : 0,
            }}
          >
            {isTyping ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <IconSymbol name="arrow.up" size={18} color={input.trim() ? "#fff" : colors.muted} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
