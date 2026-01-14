import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Importar ícone AT com silhueta de pessoa
const iconAT = require("@/assets/images/icon-at.png");

/**
 * Tela inicial do Manual Deluxe
 * Permite acesso direto a todos os módulos para demonstração
 */
export default function IndexScreen() {
  const router = useRouter();
  const colors = useColors();

  const modules = [
    {
      id: "owner",
      title: "Proprietário",
      description: "Acesse manuais, tickets e garantias do seu imóvel",
      icon: "house.fill" as const,
      route: "/(tabs)",
      color: colors.primary,
      useImage: false,
    },
    {
      id: "technician",
      title: "Técnico AT",
      description: "Gerencie atendimentos, vistorias e manutenções",
      icon: "wrench.fill" as const,
      route: "/(technician)",
      color: "#10B981",
      useImage: true, // Usar imagem com silhueta de pessoa
    },
    {
      id: "manager",
      title: "Síndico",
      description: "Dashboard consolidado de todos os imóveis",
      icon: "building.2.fill" as const,
      route: "/(manager)",
      color: "#8B5CF6",
      useImage: false,
    },
    {
      id: "builder",
      title: "Construtora",
      description: "Registre etapas de obra e componha manuais",
      icon: "hammer.fill" as const,
      route: "/(builder)",
      color: "#F59E0B",
      useImage: false,
    },
  ];

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
        <View className="flex-1 justify-center">
          {/* Header */}
          <View className="items-center mb-12">
            <Text className="text-4xl font-bold text-foreground mb-2">Manual Deluxe</Text>
            <Text className="text-lg text-muted text-center">
              Plataforma Integrada para Gestão de Edifícios de Luxo
            </Text>
          </View>

          {/* Módulos */}
          <View className="gap-4">
            {modules.map((module) => (
              <TouchableOpacity
                key={module.id}
                onPress={() => router.push(module.route as any)}
                className="bg-surface rounded-2xl p-6 border border-border"
                style={{ borderLeftWidth: 4, borderLeftColor: module.color }}
              >
                <View className="flex-row items-center gap-4">
                  <View
                    className="w-14 h-14 rounded-full items-center justify-center overflow-hidden"
                    style={{ backgroundColor: module.useImage ? "#FFFFFF" : `${module.color}20` }}
                  >
                    {module.useImage ? (
                      <Image 
                        source={iconAT} 
                        style={{ width: 48, height: 48 }}
                        resizeMode="contain"
                      />
                    ) : (
                      <IconSymbol name={module.icon} size={28} color={module.color} />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-foreground mb-1">{module.title}</Text>
                    <Text className="text-sm text-muted">{module.description}</Text>
                  </View>
                  <IconSymbol name="chevron.right" size={24} color={colors.muted} />
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Footer */}
          <View className="mt-12 items-center">
            <Text className="text-sm text-muted text-center">
              Selecione um módulo acima para começar a explorar o Manual Deluxe
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
