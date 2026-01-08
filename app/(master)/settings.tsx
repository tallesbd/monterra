import { View, Text, ScrollView, Pressable, StyleSheet, Switch } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

export default function SettingsScreen() {
  const colors = useColors();
  
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    autoApproveManagers: false,
    requireTwoFactor: false,
    maintenanceMode: false,
    debugMode: false,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const settingsSections = [
    {
      title: "Notificações",
      items: [
        { key: "emailNotifications", label: "Notificações por Email", description: "Receber alertas importantes por email", icon: "envelope.fill" },
        { key: "pushNotifications", label: "Notificações Push", description: "Receber notificações no dispositivo", icon: "bell.fill" },
      ],
    },
    {
      title: "Segurança",
      items: [
        { key: "autoApproveManagers", label: "Auto-aprovar Gestores", description: "Aprovar automaticamente novos gestores", icon: "person.badge.plus" },
        { key: "requireTwoFactor", label: "Exigir 2FA", description: "Autenticação de dois fatores obrigatória", icon: "lock.shield.fill" },
      ],
    },
    {
      title: "Sistema",
      items: [
        { key: "maintenanceMode", label: "Modo Manutenção", description: "Bloquear acesso de usuários temporariamente", icon: "wrench.fill" },
        { key: "debugMode", label: "Modo Debug", description: "Ativar logs detalhados para diagnóstico", icon: "ladybug.fill" },
      ],
    },
  ];

  const quickActions = [
    { label: "Limpar Cache", icon: "trash.fill", color: colors.warning },
    { label: "Backup do Banco", icon: "externaldrive.fill", color: colors.primary },
    { label: "Reiniciar Serviços", icon: "arrow.clockwise", color: colors.success },
    { label: "Logs do Sistema", icon: "doc.text.fill", color: colors.muted },
  ];

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Configurações do Sistema
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Gerencie as configurações globais do Manual Deluxe
          </Text>
        </View>

        {/* Settings Sections */}
        {settingsSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {section.title}
            </Text>
            
            {section.items.map((item, itemIndex) => (
              <View
                key={item.key}
                style={[
                  styles.settingItem,
                  itemIndex < section.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
              >
                <View style={styles.settingInfo}>
                  <View style={[styles.settingIcon, { backgroundColor: colors.primary + "20" }]}>
                    <IconSymbol name={item.icon as any} size={20} color={colors.primary} />
                  </View>
                  <View style={styles.settingText}>
                    <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                      {item.label}
                    </Text>
                    <Text style={[styles.settingDescription, { color: colors.muted }]}>
                      {item.description}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings[item.key as keyof typeof settings]}
                  onValueChange={() => toggleSetting(item.key as keyof typeof settings)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              </View>
            ))}
          </View>
        ))}

        {/* Quick Actions */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Ações Rápidas
          </Text>
          
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.quickActionCard,
                  { backgroundColor: colors.background, borderColor: colors.border },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.color + "20" }]}>
                  <IconSymbol name={action.icon as any} size={24} color={action.color} />
                </View>
                <Text style={[styles.quickActionLabel, { color: colors.foreground }]}>
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* System Info */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Informações do Sistema
          </Text>
          
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Versão</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>v18.1</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Ambiente</Text>
              <Text style={[styles.infoValue, { color: colors.success }]}>Produção</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Último Deploy</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>08/01/2026</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Uptime</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>99.9%</Text>
            </View>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={[styles.section, { backgroundColor: colors.error + "10", borderColor: colors.error }]}>
          <Text style={[styles.sectionTitle, { color: colors.error }]}>
            Zona de Perigo
          </Text>
          
          <Pressable
            style={({ pressed }) => [
              styles.dangerButton,
              { backgroundColor: colors.error },
              pressed && { opacity: 0.8 },
            ]}
          >
            <IconSymbol name="trash.fill" size={20} color="#fff" />
            <Text style={styles.dangerButtonText}>Resetar Todos os Dados</Text>
          </Pressable>
          
          <Text style={[styles.dangerWarning, { color: colors.error }]}>
            Esta ação é irreversível e apagará todos os dados do sistema.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 16,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickActionCard: {
    width: "47%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  infoItem: {
    width: "50%",
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  dangerButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  dangerWarning: {
    fontSize: 13,
    textAlign: "center",
  },
});
