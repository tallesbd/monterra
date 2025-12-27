import { ScrollView, Text, View, TouchableOpacity, Platform, Alert, Linking } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Dados de demonstração do técnico
const TECHNICIAN_DATA = {
  name: "João Silva",
  email: "joao.silva@hidrotech.com.br",
  phone: "+55 11 98765-4321",
  company: "HidroTech Serviços",
  role: "Técnico Sênior",
  id: "TECH-001",
  specialties: ["Hidráulica", "Elétrica", "Climatização"],
  certifications: [
    { name: "CREA-SP 123456", valid: true },
    { name: "NR-10 (Segurança em Eletricidade)", valid: true },
    { name: "NR-35 (Trabalho em Altura)", valid: true },
  ],
  stats: {
    ticketsCompleted: 127,
    asBuiltRecords: 45,
    pathologiesDocumented: 23,
    avgRating: 4.8,
  },
  assignedProperties: [
    "Edifício Grand Palais",
    "Residencial Mont Blanc",
    "Torre Lumière",
  ],
};

interface MenuItemProps {
  icon: IconSymbolName;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showArrow?: boolean;
  color?: string;
}

export default function TechnicianProfileScreen() {
  const colors = useColors();

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSwitchProfile = () => {
    handleHaptic();
    Alert.alert(
      "Trocar Perfil",
      "Deseja trocar para o perfil de Proprietário?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Trocar", 
          onPress: () => router.replace("/select-profile")
        },
      ]
    );
  };

  const handleLogout = () => {
    handleHaptic();
    Alert.alert(
      "Sair",
      "Tem certeza que deseja sair?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sair", 
          style: "destructive",
          onPress: () => router.replace("/select-profile")
        },
      ]
    );
  };

  const MenuItem = ({ icon, title, subtitle, onPress, showArrow = true, color }: MenuItemProps) => (
    <TouchableOpacity
      className="flex-row items-center py-4 border-b border-border"
      activeOpacity={0.7}
      onPress={() => {
        handleHaptic();
        onPress();
      }}
    >
      <View
        className="w-10 h-10 rounded-lg items-center justify-center mr-3"
        style={{ backgroundColor: `${color || colors.warning}20` }}
      >
        <IconSymbol name={icon} size={20} color={color || colors.warning} />
      </View>
      <View className="flex-1">
        <Text className="text-base text-foreground">{title}</Text>
        {subtitle && <Text className="text-xs text-muted mt-0.5">{subtitle}</Text>}
      </View>
      {showArrow && <IconSymbol name="chevron.right" size={16} color={colors.muted} />}
    </TouchableOpacity>
  );

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-6">
          <Text className="text-2xl font-bold text-foreground">Perfil</Text>
        </View>

        {/* Profile Card */}
        <View className="mx-6 bg-surface rounded-2xl p-5 border border-border mb-6">
          <View className="flex-row items-center mb-4">
            <View className="w-16 h-16 rounded-full bg-warning items-center justify-center mr-4">
              <Text className="text-2xl font-bold text-white">
                {TECHNICIAN_DATA.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-foreground">{TECHNICIAN_DATA.name}</Text>
              <Text className="text-sm text-muted">{TECHNICIAN_DATA.role}</Text>
              <Text className="text-xs text-warning mt-1">{TECHNICIAN_DATA.company}</Text>
            </View>
          </View>

          {/* Stats */}
          <View className="flex-row justify-between pt-4 border-t border-border">
            <View className="items-center flex-1">
              <Text className="text-xl font-bold text-warning">{TECHNICIAN_DATA.stats.ticketsCompleted}</Text>
              <Text className="text-xs text-muted mt-1">Tickets</Text>
            </View>
            <View className="items-center flex-1">
              <Text className="text-xl font-bold text-primary">{TECHNICIAN_DATA.stats.asBuiltRecords}</Text>
              <Text className="text-xs text-muted mt-1">As-Built</Text>
            </View>
            <View className="items-center flex-1">
              <Text className="text-xl font-bold text-error">{TECHNICIAN_DATA.stats.pathologiesDocumented}</Text>
              <Text className="text-xs text-muted mt-1">Patologias</Text>
            </View>
            <View className="items-center flex-1">
              <Text className="text-xl font-bold text-success">{TECHNICIAN_DATA.stats.avgRating}</Text>
              <Text className="text-xs text-muted mt-1">Avaliação</Text>
            </View>
          </View>
        </View>

        {/* Specialties */}
        <View className="mx-6 mb-6">
          <Text className="text-sm font-semibold text-foreground mb-3">Especialidades</Text>
          <View className="flex-row flex-wrap gap-2">
            {TECHNICIAN_DATA.specialties.map((specialty, index) => (
              <View key={index} className="bg-warning/10 px-3 py-2 rounded-full">
                <Text className="text-sm text-warning font-medium">{specialty}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Certifications */}
        <View className="mx-6 mb-6">
          <Text className="text-sm font-semibold text-foreground mb-3">Certificações</Text>
          <View className="bg-surface rounded-xl border border-border overflow-hidden">
            {TECHNICIAN_DATA.certifications.map((cert, index) => (
              <View
                key={index}
                className={`flex-row items-center p-4 ${
                  index < TECHNICIAN_DATA.certifications.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <IconSymbol
                  name={cert.valid ? "checkmark.seal.fill" : "xmark.seal.fill"}
                  size={20}
                  color={cert.valid ? colors.success : colors.error}
                />
                <Text className="text-sm text-foreground ml-3 flex-1">{cert.name}</Text>
                <Text className={`text-xs ${cert.valid ? "text-success" : "text-error"}`}>
                  {cert.valid ? "Válido" : "Expirado"}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Assigned Properties */}
        <View className="mx-6 mb-6">
          <Text className="text-sm font-semibold text-foreground mb-3">Empreendimentos Atribuídos</Text>
          <View className="bg-surface rounded-xl border border-border overflow-hidden">
            {TECHNICIAN_DATA.assignedProperties.map((property, index) => (
              <View
                key={index}
                className={`flex-row items-center p-4 ${
                  index < TECHNICIAN_DATA.assignedProperties.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <IconSymbol name="building.2.fill" size={18} color={colors.primary} />
                <Text className="text-sm text-foreground ml-3">{property}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Menu */}
        <View className="mx-6 mb-6">
          <Text className="text-sm font-semibold text-foreground mb-3">Configurações</Text>
          <View className="bg-surface rounded-xl border border-border px-4">
            <MenuItem
              icon="person.fill"
              title="Dados Pessoais"
              subtitle="Editar informações do perfil"
              onPress={() => {}}
            />
            <MenuItem
              icon="bell.fill"
              title="Notificações"
              subtitle="Configurar alertas e avisos"
              onPress={() => {}}
            />
            <MenuItem
              icon="doc.badge.clock.fill"
              title="Histórico de Atendimentos"
              subtitle="Ver todos os tickets concluídos"
              onPress={() => {}}
            />
            <MenuItem
              icon="shield.fill"
              title="Política de Privacidade"
              subtitle="Saiba como protegemos seus dados"
              onPress={() => Linking.openURL("https://8082-i1o3rjmtahni1kytlfwz8-77406fa3.us2.manus.computer/privacy-policy.html")}
              color={colors.primary}
            />
            <MenuItem
              icon="arrow.triangle.2.circlepath"
              title="Trocar Perfil"
              subtitle="Alternar para perfil de Proprietário"
              onPress={handleSwitchProfile}
              color={colors.accent}
            />
            <MenuItem
              icon="rectangle.portrait.and.arrow.right"
              title="Sair"
              subtitle="Encerrar sessão"
              onPress={handleLogout}
              showArrow={false}
              color={colors.error}
            />
          </View>
        </View>

        {/* App Info */}
        <View className="items-center pb-8">
          <Text className="text-xs text-muted">ManualLuxo AT v1.0.1</Text>
          <Text className="text-xs text-muted mt-1">ID: {TECHNICIAN_DATA.id}</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
