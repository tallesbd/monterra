import {
  ScrollView, Text, View, TouchableOpacity,
  Switch, Alert, Platform
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";

type UserRole = "owner" | "manager" | "supplier" | "admin";

interface AccessProfile {
  role: UserRole;
  label: string;
  description: string;
  icon: IconSymbolName;
  color: string;
  permissions: string[];
}

const ACCESS_PROFILES: AccessProfile[] = [
  {
    role: "owner", label: "Proprietário", icon: "house.fill", color: "#B8860B",
    description: "Acesso completo às 3 camadas do seu imóvel",
    permissions: ["Manual Vivo completo", "Assistência Técnica", "Concierge Residencial", "Aprovação de tickets", "Upload de documentos"],
  },
  {
    role: "manager", label: "Síndico / Administrador", icon: "building.2.fill", color: "#8B5CF6",
    description: "Gestão de múltiplos imóveis e fornecedores",
    permissions: ["Dashboard consolidado", "Gestão de equipes", "Relatórios e analytics", "Aprovação de fornecedores", "Acesso a todos os imóveis"],
  },
  {
    role: "supplier", label: "Fornecedor Premium", icon: "wrench.and.screwdriver.fill", color: "#0EA5E9",
    description: "Acesso restrito aos chamados designados",
    permissions: ["Tickets designados", "Atualização de status", "Upload de fotos", "Protocolo NDA aplicado", "Sem acesso aos dados pessoais"],
  },
  {
    role: "admin", label: "Administrador da Plataforma", icon: "shield.fill", color: "#DC2626",
    description: "Controle total da plataforma",
    permissions: ["Gestão de usuários", "Configurações globais", "Auditoria completa", "Gestão de planos", "Acesso a todos os módulos"],
  },
];

const NOTIFICATION_SETTINGS = [
  { id: "warranty_expiry", label: "Vencimento de garantias", description: "Alertas 30, 15 e 7 dias antes", enabled: true },
  { id: "ticket_update", label: "Atualizações de chamados", description: "Status e mensagens de técnicos", enabled: true },
  { id: "maintenance", label: "Lembretes de manutenção", description: "1 semana e 1 dia antes", enabled: true },
  { id: "concierge", label: "Confirmações de serviços", description: "Concierge e agendamentos", enabled: false },
  { id: "security", label: "Alertas de segurança", description: "Incidentes críticos 24/7", enabled: true },
];

export default function ProfileScreen() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const [currentRole, setCurrentRole] = useState<UserRole>("owner");
  const [notifications, setNotifications] = useState(NOTIFICATION_SETTINGS);
  const [darkMode, setDarkMode] = useState(colorScheme === "dark");

  const hap = () => { if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };

  const currentProfile = ACCESS_PROFILES.find(p => p.role === currentRole)!;

  const toggleNotification = (id: string) => {
    hap();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, enabled: !n.enabled } : n));
  };

  const PROPERTY_INFO = [
    { label: "Imóvel", value: "Grand Palais Residences" },
    { label: "Unidade", value: "Cobertura 2401 — Torre Norte" },
    { label: "Área", value: "450 m²" },
    { label: "Contrato Manual Deluxe", value: "Premium — Ativo" },
    { label: "Conta desde", value: "Janeiro 2024" },
  ];

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* ── Header ── */}
        <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20 }}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: colors.foreground }}>Perfil</Text>
        </View>

        {/* ── User Card ── */}
        <View style={{
          marginHorizontal: 24, backgroundColor: colors.surface, borderRadius: 20,
          padding: 20, borderWidth: 1, borderColor: colors.border, marginBottom: 20,
        }}>
          <View className="flex-row items-center mb-4">
            <View style={{
              width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary,
              alignItems: "center", justifyContent: "center", marginRight: 16,
              borderWidth: 3, borderColor: colors.gold,
            }}>
              <Text style={{ fontSize: 24, fontWeight: "800", color: "#fff" }}>CM</Text>
            </View>
            <View className="flex-1">
              <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground }}>Carlos Mendonça</Text>
              <Text style={{ fontSize: 13, color: colors.muted }}>carlos@mendonca.com.br</Text>
              <View style={{
                flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4,
                backgroundColor: `${colors.gold}18`, paddingHorizontal: 8, paddingVertical: 3,
                borderRadius: 20, alignSelf: "flex-start",
              }}>
                <IconSymbol name={currentProfile.icon} size={11} color={colors.gold} />
                <Text style={{ fontSize: 11, fontWeight: "700", color: colors.gold }}>{currentProfile.label}</Text>
              </View>
            </View>
          </View>

          {/* Role permissions */}
          <View style={{
            backgroundColor: `${currentProfile.color}10`, borderRadius: 12, padding: 12,
            borderWidth: 1, borderColor: `${currentProfile.color}25`,
          }}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: currentProfile.color, marginBottom: 6 }}>
              Permissões do perfil
            </Text>
            {currentProfile.permissions.map((perm, i) => (
              <View key={i} className="flex-row items-center gap-2 mb-1">
                <IconSymbol name="checkmark.circle.fill" size={12} color={currentProfile.color} />
                <Text style={{ fontSize: 12, color: colors.foreground }}>{perm}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Switch Role (Demo) ── */}
        <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Trocar Perfil de Acesso
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 12 }}>
            Selecione seu perfil para ver a experiência correspondente
          </Text>
          <View style={{ gap: 8 }}>
            {ACCESS_PROFILES.map((profile) => (
              <TouchableOpacity
                key={profile.role}
                onPress={() => { hap(); setCurrentRole(profile.role); }}
                style={{
                  flexDirection: "row", alignItems: "center",
                  backgroundColor: currentRole === profile.role ? `${profile.color}15` : colors.surface,
                  borderRadius: 14, padding: 14, borderWidth: 2,
                  borderColor: currentRole === profile.role ? profile.color : colors.border,
                }}
                activeOpacity={0.75}
              >
                <View style={{
                  width: 38, height: 38, borderRadius: 10, marginRight: 12,
                  backgroundColor: `${profile.color}20`, alignItems: "center", justifyContent: "center",
                }}>
                  <IconSymbol name={profile.icon} size={18} color={profile.color} />
                </View>
                <View className="flex-1">
                  <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>{profile.label}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>{profile.description}</Text>
                </View>
                {currentRole === profile.role && (
                  <IconSymbol name="checkmark.circle.fill" size={20} color={profile.color} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Property Info ── */}
        <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Informações do Imóvel
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: "hidden",
          }}>
            {PROPERTY_INFO.map((item, i) => (
              <View key={i} style={{
                flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                padding: 14, borderBottomWidth: i < PROPERTY_INFO.length - 1 ? 1 : 0,
                borderBottomColor: colors.border,
              }}>
                <Text style={{ fontSize: 13, color: colors.muted }}>{item.label}</Text>
                <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground, textAlign: "right", flex: 1, marginLeft: 16 }}>
                  {item.value}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Notifications ── */}
        <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Notificações
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: "hidden",
          }}>
            {notifications.map((notif, i) => (
              <View key={notif.id} style={{
                flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                padding: 14, borderBottomWidth: i < notifications.length - 1 ? 1 : 0,
                borderBottomColor: colors.border,
              }}>
                <View className="flex-1 mr-4">
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>{notif.label}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>{notif.description}</Text>
                </View>
                <Switch
                  value={notif.enabled}
                  onValueChange={() => toggleNotification(notif.id)}
                  trackColor={{ false: colors.border, true: `${colors.gold}60` }}
                  thumbColor={notif.enabled ? colors.gold : colors.muted}
                />
              </View>
            ))}
          </View>
        </View>

        {/* ── Appearance ── */}
        <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Aparência
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border,
          }}>
            <View style={{
              flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14,
              borderBottomWidth: 1, borderBottomColor: colors.border,
            }}>
              <View className="flex-row items-center gap-3">
                <View style={{
                  width: 34, height: 34, borderRadius: 8, backgroundColor: `${colors.primary}15`,
                  alignItems: "center", justifyContent: "center",
                }}>
                  <IconSymbol name="moon.fill" size={16} color={colors.primary} />
                </View>
                <View>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>Modo Escuro</Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>Design premium noturno</Text>
                </View>
              </View>
              <Switch
                value={darkMode}
                onValueChange={() => { hap(); setDarkMode(!darkMode); }}
                trackColor={{ false: colors.border, true: `${colors.primary}60` }}
                thumbColor={darkMode ? colors.primary : colors.muted}
              />
            </View>
            <TouchableOpacity
              onPress={() => { hap(); router.push("/dev/theme-lab" as any); }}
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14 }}
            >
              <View className="flex-row items-center gap-3">
                <View style={{
                  width: 34, height: 34, borderRadius: 8, backgroundColor: `${colors.gold}15`,
                  alignItems: "center", justifyContent: "center",
                }}>
                  <IconSymbol name="paintpalette.fill" size={16} color={colors.gold} />
                </View>
                <View>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>Lab de Temas</Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>Personalização avançada</Text>
                </View>
              </View>
              <IconSymbol name="chevron.right" size={16} color={colors.muted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Settings Actions ── */}
        <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
            Configurações
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: "hidden",
          }}>
            {[
              { label: "Documentos & certificados", icon: "doc.badge.gearshape.fill" as IconSymbolName, route: "/settings/certificates" },
              { label: "WhatsApp Business", icon: "message.fill" as IconSymbolName, route: "/settings/whatsapp" },
              { label: "Notificações push", icon: "bell.badge.fill" as IconSymbolName, route: "/settings/notifications" },
              { label: "Plano e assinatura", icon: "creditcard.fill" as IconSymbolName, route: "/plans" },
            ].map((item, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => { hap(); router.push(item.route as any); }}
                style={{
                  flexDirection: "row", alignItems: "center", padding: 14,
                  borderBottomWidth: i < 3 ? 1 : 0, borderBottomColor: colors.border,
                }}
                activeOpacity={0.7}
              >
                <View style={{
                  width: 34, height: 34, borderRadius: 8, backgroundColor: `${colors.primary}12`,
                  alignItems: "center", justifyContent: "center", marginRight: 12,
                }}>
                  <IconSymbol name={item.icon} size={16} color={colors.primary} />
                </View>
                <Text style={{ flex: 1, fontSize: 13, fontWeight: "500", color: colors.foreground }}>{item.label}</Text>
                <IconSymbol name="chevron.right" size={15} color={colors.muted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Support & Emergency ── */}
        <View style={{ marginHorizontal: 24, marginBottom: 20 }}>
          <TouchableOpacity
            onPress={() => { hap(); Alert.alert("Suporte Premium 24/7", "Conectando com nossa equipe especializada..."); }}
            style={{
              flexDirection: "row", alignItems: "center", justifyContent: "center",
              backgroundColor: `${colors.primary}15`, borderRadius: 16, padding: 16,
              borderWidth: 1, borderColor: `${colors.primary}30`, gap: 10,
            }}
          >
            <View style={{
              width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary,
              alignItems: "center", justifyContent: "center",
            }}>
              <IconSymbol name="headphones" size={18} color="#fff" />
            </View>
            <View>
              <Text style={{ fontSize: 14, fontWeight: "700", color: colors.primary }}>Suporte Premium 24/7</Text>
              <Text style={{ fontSize: 11, color: colors.muted }}>Equipe dedicada ao seu imóvel</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Logout ── */}
        <View style={{ marginHorizontal: 24 }}>
          <TouchableOpacity
            onPress={() => {
              hap();
              Alert.alert("Sair", "Deseja encerrar a sessão?", [
                { text: "Cancelar", style: "cancel" },
                { text: "Sair", style: "destructive", onPress: () => router.replace("/login" as any) },
              ]);
            }}
            style={{
              flexDirection: "row", alignItems: "center", justifyContent: "center",
              borderRadius: 16, padding: 14, gap: 8,
              borderWidth: 1, borderColor: `${colors.error}30`,
            }}
          >
            <IconSymbol name="rectangle.portrait.and.arrow.right" size={16} color={colors.error} />
            <Text style={{ fontSize: 14, fontWeight: "600", color: colors.error }}>Encerrar sessão</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 11, color: colors.muted, textAlign: "center", marginTop: 12 }}>
            Manual Deluxe v2.0 • Plataforma premium para imóveis de luxo
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
