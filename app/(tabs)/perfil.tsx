/**
 * Monterra Perfil — Gestão de Conta e Configurações
 * RBAC: owner, manager, supplier, admin
 */
import {
  ScrollView, Text, View, TouchableOpacity,
  Switch, Modal,
} from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useThemeContext } from "@/lib/theme-provider";
import { MonterraLogotype } from "@/components/monterra-logo";

// ─── Types ───────────────────────────────────────────────
type UserRole = "owner" | "manager" | "supplier" | "admin";

interface Permission {
  label: string;
  granted: boolean;
  icon: IconSymbolName;
}

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
  icon: IconSymbolName;
}

// ─── Role configurations ──────────────────────────────────
const ROLE_CONFIG: Record<UserRole, {
  label: string;
  color: string;
  badge: string;
  description: string;
  icon: IconSymbolName;
}> = {
  owner: {
    label: "Proprietário",
    color: "#C9A227",
    badge: "OWNER",
    description: "Acesso completo a todos os módulos e histórico do imóvel",
    icon: "crown.fill",
  },
  manager: {
    label: "Gestor Monterra",
    color: "#4A7C3F",
    badge: "MANAGER",
    description: "Gerenciamento de tickets, fornecedores e relatórios",
    icon: "person.badge.shield.checkmark.fill",
  },
  supplier: {
    label: "Fornecedor Credenciado",
    color: "#A0705A",
    badge: "SUPPLIER",
    description: "Acesso a ordens de serviço e comunicação com gestores",
    icon: "wrench.and.screwdriver.fill",
  },
  admin: {
    label: "Administrador",
    color: "#1B4332",
    badge: "ADMIN",
    description: "Configuração do sistema, onboarding e gestão de usuários",
    icon: "shield.lefthalf.filled",
  },
};

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  owner: [
    { label: "Dashboard completo", granted: true, icon: "house.fill" },
    { label: "Monterra Codex completo", granted: true, icon: "book.fill" },
    { label: "Monterra Custos completo", granted: true, icon: "wrench.and.screwdriver.fill" },
    { label: "Monterra Privatum completo", granted: true, icon: "star.fill" },
    { label: "Assistente IA", granted: true, icon: "cpu.fill" },
    { label: "Exportar documentos", granted: true, icon: "arrow.up.doc.fill" },
    { label: "Contato direto gerente", granted: true, icon: "phone.fill" },
    { label: "Gestão de usuários", granted: false, icon: "person.3.fill" },
  ],
  manager: [
    { label: "Dashboard completo", granted: true, icon: "house.fill" },
    { label: "Monterra Codex (leitura)", granted: true, icon: "book.fill" },
    { label: "Monterra Custos (edição)", granted: true, icon: "wrench.and.screwdriver.fill" },
    { label: "Monterra Privatum (leitura)", granted: true, icon: "star.fill" },
    { label: "Assistente IA", granted: true, icon: "cpu.fill" },
    { label: "Exportar relatórios", granted: true, icon: "arrow.up.doc.fill" },
    { label: "Gestão de fornecedores", granted: true, icon: "building.2.fill" },
    { label: "Gestão de usuários", granted: true, icon: "person.3.fill" },
  ],
  supplier: [
    { label: "Dashboard resumido", granted: true, icon: "house.fill" },
    { label: "Codex (somente NDA assinado)", granted: false, icon: "book.fill" },
    { label: "Ordens de serviço", granted: true, icon: "wrench.and.screwdriver.fill" },
    { label: "Privatum (sem acesso)", granted: false, icon: "star.fill" },
    { label: "Assistente IA (sem acesso)", granted: false, icon: "cpu.fill" },
    { label: "Upload de laudos técnicos", granted: true, icon: "arrow.up.doc.fill" },
    { label: "Chat com gerente", granted: true, icon: "message.fill" },
    { label: "Gestão de usuários", granted: false, icon: "person.3.fill" },
  ],
  admin: [
    { label: "Dashboard completo", granted: true, icon: "house.fill" },
    { label: "Todos os módulos", granted: true, icon: "book.fill" },
    { label: "Configuração do sistema", granted: true, icon: "gear" },
    { label: "Todos os imóveis", granted: true, icon: "building.2.fill" },
    { label: "Assistente IA (admin)", granted: true, icon: "cpu.fill" },
    { label: "Exportar tudo", granted: true, icon: "arrow.up.doc.fill" },
    { label: "Gestão de usuários", granted: true, icon: "person.3.fill" },
    { label: "Configurações de billing", granted: true, icon: "creditcard.fill" },
  ],
};

// ─── Main Screen ──────────────────────────────────────────
export default function PerfilScreen() {
  const colors = useColors();
  const { colorScheme, setColorScheme } = useThemeContext();
  const isDark = colorScheme === "dark";
  const toggleColorScheme = () => setColorScheme(isDark ? "light" : "dark");

  const [currentRole, setCurrentRole] = useState<UserRole>("owner");
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [notifications, setNotifications] = useState<NotificationSetting[]>([
    { id: "n1", label: "Alertas críticos", description: "Falhas de sistema e emergências", enabled: true, icon: "exclamationmark.triangle.fill" },
    { id: "n2", label: "Garantias expirando", description: "Aviso 30 dias antes do vencimento", enabled: true, icon: "shield.fill" },
    { id: "n3", label: "Manutenções agendadas", description: "Lembrete 48h antes de cada serviço", enabled: true, icon: "calendar" },
    { id: "n4", label: "Tickets atualizados", description: "Progresso e resolução de chamados", enabled: true, icon: "wrench.and.screwdriver.fill" },
    { id: "n5", label: "Hospitalidade", description: "Confirmações de chegada/partida/eventos", enabled: true, icon: "house.fill" },
    { id: "n6", label: "Relatório semanal", description: "Resumo de atividades às segundas", enabled: false, icon: "doc.text.fill" },
    { id: "n7", label: "Novas recomendações IA", description: "Insights proativos do Assistente", enabled: true, icon: "cpu.fill" },
  ]);

  const rc = ROLE_CONFIG[currentRole];
  const perms = ROLE_PERMISSIONS[currentRole];

  const propertyData = {
    name: "Residência Morumbi — Bloco A, Unidade 1201",
    area: "1.840 m²",
    floors: "3 pavimentos + subsolo",
    builder: "Monterra Engenharia Ltda.",
    delivery: "Janeiro 2023",
    manager: "Renata Cavalcanti",
    codex: "Ativo · 7 garantias cadastradas",
    custos: "SLA Platinum · Ativo",
    privatum: "Gestão completa · Ativo",
  };

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Header ── */}
        <View style={{ padding: 20, paddingTop: 16 }}>
          <MonterraLogotype size={28} />
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4, letterSpacing: 0.5 }}>
            Conta e Configurações
          </Text>
        </View>

        {/* ── User Card ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 20, padding: 20,
            borderWidth: 1.5, borderColor: `${rc.color}40`,
            shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 10, elevation: 4,
          }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
              {/* Avatar */}
              <View style={{
                width: 64, height: 64, borderRadius: 32,
                backgroundColor: `${rc.color}20`, alignItems: "center", justifyContent: "center",
                marginRight: 16, borderWidth: 2, borderColor: `${rc.color}50`,
              }}>
                <IconSymbol name={rc.icon} size={28} color={rc.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: "800", color: colors.foreground }}>
                  Ricardo Monteiro
                </Text>
                <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
                  ricardo.monteiro@email.com
                </Text>
                <TouchableOpacity
                  onPress={() => { setShowRoleModal(true); Haptics.selectionAsync(); }}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6,
                    backgroundColor: `${rc.color}18`, paddingHorizontal: 10, paddingVertical: 4,
                    borderRadius: 8, alignSelf: "flex-start",
                  }}
                >
                  <IconSymbol name={rc.icon} size={12} color={rc.color} />
                  <Text style={{ fontSize: 11, fontWeight: "800", color: rc.color, letterSpacing: 0.5 }}>
                    {rc.badge}
                  </Text>
                  <IconSymbol name="chevron.down" size={10} color={rc.color} />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18 }}>
              {rc.description}
            </Text>
          </View>
        </View>

        {/* ── Property Summary ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Imóvel Vinculado
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, padding: 16,
            shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
          }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.primary, marginBottom: 12 }}>
              {propertyData.name}
            </Text>
            {Object.entries(propertyData).filter(([k]) => k !== "name").map(([k, v]) => (
              <View key={k} style={{
                flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border,
              }}>
                <Text style={{ fontSize: 11, color: colors.muted, textTransform: "capitalize", flex: 1 }}>
                  {k.charAt(0).toUpperCase() + k.slice(1)}
                </Text>
                <Text style={{ fontSize: 12, color: colors.foreground, fontWeight: "600", flex: 2, textAlign: "right" }}>
                  {v}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Permissions ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Permissões do Perfil
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, overflow: "hidden",
            shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
          }}>
            {perms.map((p, i) => (
              <View key={i} style={{
                flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12,
                borderBottomWidth: i < perms.length - 1 ? 1 : 0, borderBottomColor: colors.border,
              }}>
                <View style={{
                  width: 32, height: 32, borderRadius: 8,
                  backgroundColor: p.granted ? `${colors.success}18` : `${colors.muted}12`,
                  alignItems: "center", justifyContent: "center", marginRight: 12,
                }}>
                  <IconSymbol name={p.icon} size={15} color={p.granted ? colors.success : colors.muted} />
                </View>
                <Text style={{ flex: 1, fontSize: 13, color: p.granted ? colors.foreground : colors.muted }}>
                  {p.label}
                </Text>
                <IconSymbol
                  name={p.granted ? "checkmark.circle.fill" : "xmark.circle.fill"}
                  size={18}
                  color={p.granted ? colors.success : colors.error}
                />
              </View>
            ))}
          </View>
        </View>

        {/* ── Notifications ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Notificações
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, overflow: "hidden",
            shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
          }}>
            {notifications.map((n, i) => (
              <View key={n.id} style={{
                flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12,
                borderBottomWidth: i < notifications.length - 1 ? 1 : 0, borderBottomColor: colors.border,
              }}>
                <View style={{
                  width: 32, height: 32, borderRadius: 8,
                  backgroundColor: n.enabled ? `${colors.primary}15` : `${colors.muted}10`,
                  alignItems: "center", justifyContent: "center", marginRight: 12,
                }}>
                  <IconSymbol name={n.icon} size={15} color={n.enabled ? colors.primary : colors.muted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>
                    {n.label}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>{n.description}</Text>
                </View>
                <Switch
                  value={n.enabled}
                  onValueChange={(v) => {
                    Haptics.selectionAsync();
                    setNotifications(prev => prev.map(p => p.id === n.id ? { ...p, enabled: v } : p));
                  }}
                  trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                  thumbColor={n.enabled ? colors.primary : colors.muted}
                />
              </View>
            ))}
          </View>
        </View>

        {/* ── Appearance ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Aparência
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16,
            shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
          }}>
            <View style={{
              flexDirection: "row", alignItems: "center", padding: 16,
              borderBottomWidth: 1, borderBottomColor: colors.border,
            }}>
              <View style={{
                width: 32, height: 32, borderRadius: 8,
                backgroundColor: `${colors.primary}15`, alignItems: "center", justifyContent: "center", marginRight: 12,
              }}>
                <IconSymbol name={isDark ? "moon.fill" : "sun.max.fill"} size={15} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>
                  Modo {isDark ? "Escuro" : "Claro"}
                </Text>
                <Text style={{ fontSize: 11, color: colors.muted }}>Alternar tema da interface</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={() => { Haptics.selectionAsync(); toggleColorScheme(); }}
                trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                thumbColor={isDark ? colors.primary : colors.muted}
              />
            </View>
            {/* Language */}
            <TouchableOpacity style={{
              flexDirection: "row", alignItems: "center", padding: 16,
            }}>
              <View style={{
                width: 32, height: 32, borderRadius: 8,
                backgroundColor: `${colors.gold}15`, alignItems: "center", justifyContent: "center", marginRight: 12,
              }}>
                <IconSymbol name="globe" size={15} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>Idioma</Text>
                <Text style={{ fontSize: 11, color: colors.muted }}>Português (Brasil)</Text>
              </View>
              <IconSymbol name="chevron.right" size={14} color={colors.muted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Account Actions ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Conta
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, overflow: "hidden",
            shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
          }}>
            {[
              { icon: "person.fill" as IconSymbolName, label: "Editar perfil", color: colors.primary },
              { icon: "lock.fill" as IconSymbolName, label: "Segurança e senha", color: colors.primary },
              { icon: "doc.text.fill" as IconSymbolName, label: "Documentos e contratos", color: colors.primary },
              { icon: "arrow.up.doc.fill" as IconSymbolName, label: "Exportar dados do imóvel", color: colors.gold },
              { icon: "envelope.fill" as IconSymbolName, label: "Suporte Monterra", color: colors.earth },
            ].map((item, i, arr) => (
              <TouchableOpacity
                key={i}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                style={{
                  flexDirection: "row", alignItems: "center", padding: 14,
                  borderBottomWidth: i < arr.length - 1 ? 1 : 0, borderBottomColor: colors.border,
                }}
              >
                <View style={{
                  width: 32, height: 32, borderRadius: 8,
                  backgroundColor: `${item.color}15`, alignItems: "center", justifyContent: "center", marginRight: 12,
                }}>
                  <IconSymbol name={item.icon} size={15} color={item.color} />
                </View>
                <Text style={{ flex: 1, fontSize: 13, fontWeight: "600", color: colors.foreground }}>
                  {item.label}
                </Text>
                <IconSymbol name="chevron.right" size={14} color={colors.muted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Logout ── */}
        <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
          <TouchableOpacity
            onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)}
            style={{
              backgroundColor: `${colors.error}12`, borderRadius: 16, padding: 16,
              flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
              borderWidth: 1, borderColor: `${colors.error}30`,
            }}
          >
            <IconSymbol name="rectangle.portrait.and.arrow.right" size={18} color={colors.error} />
            <Text style={{ fontSize: 14, fontWeight: "700", color: colors.error }}>Sair da conta</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 11, color: colors.muted, textAlign: "center", marginTop: 16, letterSpacing: 0.3 }}>
            Monterra v2.0.0 · com.monterra.app
          </Text>
          <Text style={{ fontSize: 10, color: colors.muted, textAlign: "center", marginTop: 4, fontStyle: "italic" }}>
            "Onde a obra termina, o patrimônio começa."
          </Text>
        </View>
      </ScrollView>

      {/* ── Role Modal ── */}
      <Modal
        visible={showRoleModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRoleModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={{
            flexDirection: "row", alignItems: "center", justifyContent: "space-between",
            padding: 20, borderBottomWidth: 1, borderBottomColor: colors.border,
          }}>
            <Text style={{ fontSize: 17, fontWeight: "800", color: colors.foreground }}>
              Perfis de Acesso
            </Text>
            <TouchableOpacity onPress={() => setShowRoleModal(false)}>
              <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ padding: 20 }}>
            <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 20, lineHeight: 20 }}>
              Selecione o perfil de acesso. Cada perfil possui permissões específicas no ecossistema Monterra.
            </Text>
            {(["owner", "manager", "supplier", "admin"] as UserRole[]).map(role => {
              const rc2 = ROLE_CONFIG[role];
              const isActive = currentRole === role;
              return (
                <TouchableOpacity
                  key={role}
                  onPress={() => {
                    setCurrentRole(role);
                    Haptics.selectionAsync();
                    setTimeout(() => setShowRoleModal(false), 300);
                  }}
                  style={{
                    backgroundColor: isActive ? `${rc2.color}15` : colors.surface,
                    borderRadius: 16, padding: 16, marginBottom: 12,
                    borderWidth: isActive ? 2 : 1,
                    borderColor: isActive ? rc2.color : colors.border,
                    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View style={{
                      width: 42, height: 42, borderRadius: 10,
                      backgroundColor: `${rc2.color}20`, alignItems: "center", justifyContent: "center", marginRight: 12,
                    }}>
                      <IconSymbol name={rc2.icon} size={20} color={rc2.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Text style={{ fontSize: 15, fontWeight: "800", color: colors.foreground }}>
                          {rc2.label}
                        </Text>
                        <View style={{
                          backgroundColor: `${rc2.color}20`, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
                        }}>
                          <Text style={{ fontSize: 9, fontWeight: "800", color: rc2.color }}>{rc2.badge}</Text>
                        </View>
                      </View>
                      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>{rc2.description}</Text>
                    </View>
                    {isActive && (
                      <IconSymbol name="checkmark.circle.fill" size={22} color={rc2.color} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
