import { Text, View, TouchableOpacity, Platform, ScrollView } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useUserProfile, UserProfileType } from "@/lib/user-profile-context";
import { useAuthContext } from "@/lib/auth-context";

interface ProfileOption {
  type: UserProfileType;
  title: string;
  description: string;
  icon: IconSymbolName;
  features: string[];
  color: string;
}

const PROFILE_OPTIONS: ProfileOption[] = [
  {
    type: "owner",
    title: "Proprietário",
    description: "Acesse manuais, acompanhe tickets e gerencie seu imóvel",
    icon: "house.fill",
    color: "primary",
    features: [
      "Manuais interativos do imóvel",
      "Acompanhamento de tickets",
      "Dossiê jurídico",
      "Alertas de manutenção",
    ],
  },
  {
    type: "technician",
    title: "Técnico AT",
    description: "Gerencie atendimentos, registre As-Built e documente patologias",
    icon: "wrench.and.screwdriver.fill",
    color: "warning",
    features: [
      "Dashboard de atendimentos",
      "Coleta de fotos e evidências",
      "Registros As-Built",
      "Documentação de patologias",
    ],
  },
  {
    type: "manager",
    title: "Síndico / Administrador",
    description: "Visão consolidada de todos os empreendimentos e equipe técnica",
    icon: "building.2.fill",
    color: "success",
    features: [
      "Dashboard consolidado",
      "Gestão de múltiplos imóveis",
      "Gerenciamento de equipe",
      "Relatórios e analytics",
    ],
  },
  {
    type: "builder",
    title: "Construtora",
    description: "Registre processos executivos, garantias e componha manuais",
    icon: "hammer.fill",
    color: "error",
    features: [
      "Registro de etapas de obra",
      "Banco de notas fiscais",
      "Gestão de garantias",
      "Composição automática de manuais",
    ],
  },
];

export default function SelectProfileScreen() {
  const colors = useColors();
  const { switchProfile, isLoading } = useUserProfile();
  const { user, isAuthenticated, logout } = useAuthContext();

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const getColor = (colorName: string) => {
    switch (colorName) {
      case "primary":
        return colors.primary;
      case "warning":
        return colors.warning;
      case "success":
        return colors.success;
      case "error":
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const handleSelectProfile = async (type: UserProfileType) => {
    handleHaptic();
    try {
      await switchProfile(type);
      
      if (type === "technician") {
        router.replace("/(technician)");
      } else if (type === "manager") {
        router.replace("/(manager)");
      } else if (type === "builder") {
        router.replace("/(builder)");
      } else {
        router.replace("/(tabs)");
      }
    } catch (error) {
      console.error("Error selecting profile:", error);
    }
  };

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]} className="px-6">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header com usuário */}
        <View className="items-center pt-8 pb-6">
          {isAuthenticated && user ? (
            <View className="items-center">
              <View className="w-16 h-16 rounded-full bg-primary items-center justify-center mb-3">
                <Text className="text-xl font-bold text-white">
                  {user.name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "U"}
                </Text>
              </View>
              <Text className="text-lg font-semibold text-foreground">
                Olá, {user.name?.split(" ")[0] || "Usuário"}
              </Text>
              <Text className="text-sm text-muted">{user.email}</Text>
              <TouchableOpacity
                className="mt-2 px-3 py-1 rounded-full bg-surface border border-border"
                onPress={async () => {
                  handleHaptic();
                  await logout();
                  router.replace("/login" as any);
                }}
              >
                <Text className="text-xs text-muted">Sair</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="items-center">
              <View className="w-16 h-16 rounded-2xl bg-primary items-center justify-center mb-3">
                <IconSymbol name="building.2.fill" size={32} color="#FFFFFF" />
              </View>
              <Text className="text-xl font-bold text-foreground">Manual Deluxe</Text>
              <TouchableOpacity
                className="mt-2 px-4 py-2 rounded-full bg-primary"
                onPress={() => {
                  handleHaptic();
                  router.push("/login" as any);
                }}
              >
                <Text className="text-sm font-medium text-white">Fazer Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View className="items-center mb-4">
          <Text className="text-base font-medium text-foreground">Selecione seu perfil de acesso</Text>
        </View>

        {/* Profile Options */}
        <View className="gap-4 pb-4">
          {PROFILE_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.type}
              className="bg-surface rounded-2xl p-5 border border-border"
              activeOpacity={0.7}
              onPress={() => handleSelectProfile(option.type)}
              disabled={isLoading}
            >
              <View className="flex-row items-start">
                <View 
                  className="w-14 h-14 rounded-xl items-center justify-center mr-4"
                  style={{ backgroundColor: getColor(option.color) + "15" }}
                >
                  <IconSymbol
                    name={option.icon}
                    size={28}
                    color={getColor(option.color)}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-foreground">{option.title}</Text>
                  <Text className="text-sm text-muted mt-1">{option.description}</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={colors.muted} />
              </View>

              {/* Features */}
              <View className="mt-4 pt-4 border-t border-border">
                {option.features.map((feature, index) => (
                  <View key={index} className="flex-row items-center mb-2">
                    <IconSymbol name="checkmark.circle.fill" size={14} color={colors.success} />
                    <Text className="text-sm text-muted ml-2">{feature}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View className="py-6 items-center">
          <Text className="text-xs text-muted text-center">
            Você pode trocar de perfil a qualquer momento nas configurações
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
