import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Platform,
  Alert,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useUserProfile } from "@/lib/user-profile-context";

export default function BuilderProfileScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile, clearProfile } = useUserProfile();

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleLogout = () => {
    handleHaptic();
    Alert.alert(
      "Sair",
      "Deseja realmente sair do aplicativo?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            await clearProfile();
            router.replace("/select-profile");
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      title: "Configurações",
      items: [
        {
          icon: "bell.fill",
          label: "Notificações",
          route: "/settings/notifications",
          color: colors.primary,
        },
        {
          icon: "person.fill",
          label: "Dados da Empresa",
          route: "/builder/company-data",
          color: colors.primary,
        },
      ],
    },
    {
      title: "Relatórios",
      items: [
        {
          icon: "doc.text.fill",
          label: "Gerar Relatórios",
          route: "/builder/reports",
          color: colors.primary,
        },
        {
          icon: "chart.bar.fill",
          label: "Analytics",
          route: "/builder/analytics",
          color: colors.success,
        },
      ],
    },
    {
      title: "Suporte",
      items: [
        {
          icon: "shield.fill",
          label: "Política de Privacidade",
          route: "/privacy",
          color: colors.primary,
          action: () => Linking.openURL("https://8082-i1o3rjmtahni1kytlfwz8-77406fa3.us2.manus.computer/privacy-policy.html"),
        },
        {
          icon: "questionmark.circle.fill",
          label: "Central de Ajuda",
          route: "/help",
          color: colors.muted,
        },
        {
          icon: "envelope.fill",
          label: "Contato",
          route: "/contact",
          color: colors.muted,
        },
      ],
    },
  ];

  return (
    <ScreenContainer>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Perfil</Text>
        </View>

        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.warning + "15" }]}>
            <Text style={[styles.avatarText, { color: colors.warning }]}>
              {profile?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2) || "CN"}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.foreground }]}>
              {profile?.name || "Construtora"}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.muted }]}>
              {profile?.email || "contato@construtora.com"}
            </Text>
            <View style={[styles.roleBadge, { backgroundColor: colors.warning + "15" }]}>
              <Text style={[styles.roleText, { color: colors.warning }]}>
                Construtora
              </Text>
            </View>
          </View>
        </View>

        {/* Company Info */}
        {profile?.builderData && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Informações da Empresa
            </Text>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Empresa:</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {profile.builderData.companyName}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>CNPJ:</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {profile.builderData.cnpj}
              </Text>
            </View>
            {profile.builderData.crea && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.muted }]}>CREA:</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>
                  {profile.builderData.crea}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Projects Summary */}
        {profile?.builderData?.projects && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Empreendimentos
            </Text>
            {profile.builderData.projects.map((project) => (
              <View key={project.id} style={[styles.projectItem, { borderBottomColor: colors.border }]}>
                <View style={[styles.projectIcon, { backgroundColor: colors.warning + "10" }]}>
                  <IconSymbol name="building.2.fill" size={20} color={colors.warning} />
                </View>
                <View style={styles.projectInfo}>
                  <Text style={[styles.projectName, { color: colors.foreground }]}>
                    {project.name}
                  </Text>
                  <Text style={[styles.projectAddress, { color: colors.muted }]}>
                    {project.totalUnits} unidades • {Math.round((project.completedUnits / project.totalUnits) * 100)}% concluído
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Menu Sections */}
        {menuItems.map((section) => (
          <View
            key={section.title}
            style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {section.title}
            </Text>
            {section.items.map((item, index) => (
              <Pressable
                key={item.label}
                onPress={() => {
                  handleHaptic();
                  if ((item as any).action) {
                    (item as any).action();
                  } else {
                    router.push(item.route as any);
                  }
                }}
                style={({ pressed }) => [
                  styles.menuItem,
                  { borderBottomColor: colors.border },
                  index === section.items.length - 1 && { borderBottomWidth: 0 },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={[styles.menuIcon, { backgroundColor: item.color + "15" }]}>
                  <IconSymbol name={item.icon as any} size={20} color={item.color} />
                </View>
                <Text style={[styles.menuLabel, { color: colors.foreground }]}>
                  {item.label}
                </Text>
                <IconSymbol name="chevron.right" size={16} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        ))}

        {/* Logout Button */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            { backgroundColor: colors.error + "10", borderColor: colors.error + "30" },
            pressed && { opacity: 0.9 },
          ]}
        >
          <IconSymbol name="rectangle.portrait.and.arrow.right" size={20} color={colors.error} />
          <Text style={[styles.logoutText, { color: colors.error }]}>Sair do Aplicativo</Text>
        </Pressable>

        {/* App Version */}
        <Text style={[styles.version, { color: colors.muted }]}>
          ManualLuxo v1.0.1 • Build 2024.12
        </Text>

        <View style={{ height: 100 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  profileCard: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "700",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "700",
  },
  profileEmail: {
    fontSize: 14,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  roleText: {
    fontSize: 12,
    fontWeight: "600",
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    padding: 16,
    paddingBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  projectItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  projectIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 14,
    fontWeight: "600",
  },
  projectAddress: {
    fontSize: 12,
    marginTop: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
  },
  logoutButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "600",
  },
  version: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 8,
  },
});
