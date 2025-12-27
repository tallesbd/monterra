import { ScrollView, Text, View, TouchableOpacity, Switch, Platform, Linking } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Dados de demonstração do usuário
const DEMO_USER = {
  name: "Roberto Mendes",
  email: "roberto.mendes@email.com",
  phone: "+55 11 99999-8888",
  role: "Proprietário",
};

const DEMO_PROPERTY = {
  name: "Edifício Grand Palais",
  unit: "Cobertura 2401",
  tower: "Torre Norte",
  area: "450m²",
  address: "Av. Brigadeiro Faria Lima, 3000",
  city: "São Paulo - SP",
  deliveryDate: "01 Nov 2025",
};

const DEMO_CONTACTS = [
  { id: "1", name: "Síndico - Carlos Alberto", phone: "+55 11 98888-7777", icon: "person.fill" as IconSymbolName },
  { id: "2", name: "Administradora Luxo", phone: "+55 11 3333-4444", icon: "building.2.fill" as IconSymbolName },
  { id: "3", name: "Emergência 24h", phone: "+55 11 5555-6666", icon: "phone.fill" as IconSymbolName },
];

const DEMO_DOCUMENTS = [
  { id: "1", name: "Contrato de Compra e Venda", type: "PDF", size: "2.4 MB" },
  { id: "2", name: "Planta do Apartamento", type: "PDF", size: "5.1 MB" },
  { id: "3", name: "Memorial Descritivo", type: "PDF", size: "1.8 MB" },
  { id: "4", name: "Convenção do Condomínio", type: "PDF", size: "890 KB" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [maintenanceAlerts, setMaintenanceAlerts] = useState(true);
  const [ticketUpdates, setTicketUpdates] = useState(true);

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleCall = (phone: string) => {
    handleHaptic();
    Linking.openURL(`tel:${phone.replace(/\D/g, "")}`);
  };

  const renderSettingRow = (
    icon: IconSymbolName,
    title: string,
    value: boolean,
    onValueChange: (value: boolean) => void
  ) => (
    <View className="flex-row items-center justify-between py-4 border-b border-border">
      <View className="flex-row items-center flex-1">
        <View className="w-8 h-8 rounded-lg bg-primary/10 items-center justify-center mr-3">
          <IconSymbol name={icon} size={16} color={colors.primary} />
        </View>
        <Text className="text-sm text-foreground">{title}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={(val) => {
          handleHaptic();
          onValueChange(val);
        }}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );

  const renderMenuRow = (icon: IconSymbolName, title: string, subtitle?: string, onPress?: () => void) => (
    <TouchableOpacity
      className="flex-row items-center py-4 border-b border-border"
      activeOpacity={0.7}
      onPress={() => {
        handleHaptic();
        onPress?.();
      }}
    >
      <View className="w-8 h-8 rounded-lg bg-primary/10 items-center justify-center mr-3">
        <IconSymbol name={icon} size={16} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="text-sm text-foreground">{title}</Text>
        {subtitle && <Text className="text-xs text-muted mt-0.5">{subtitle}</Text>}
      </View>
      <IconSymbol name="chevron.right" size={16} color={colors.muted} />
    </TouchableOpacity>
  );

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header */}
        <View className="px-6 pt-4 pb-6">
          <Text className="text-2xl font-bold text-foreground">Perfil</Text>
        </View>

        {/* User Card */}
        <View className="mx-6 bg-surface rounded-2xl p-5 border border-border mb-6">
          <View className="flex-row items-center mb-4">
            <View className="w-16 h-16 rounded-full bg-primary items-center justify-center mr-4">
              <Text className="text-2xl font-bold text-white">
                {DEMO_USER.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-foreground">{DEMO_USER.name}</Text>
              <Text className="text-sm text-muted">{DEMO_USER.role}</Text>
            </View>
            <TouchableOpacity
              className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center"
              activeOpacity={0.7}
              onPress={handleHaptic}
            >
              <IconSymbol name="pencil" size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
          
          <View className="pt-4 border-t border-border">
            <View className="flex-row items-center mb-3">
              <IconSymbol name="envelope.fill" size={16} color={colors.muted} />
              <Text className="text-sm text-muted ml-3">{DEMO_USER.email}</Text>
            </View>
            <View className="flex-row items-center">
              <IconSymbol name="phone.fill" size={16} color={colors.muted} />
              <Text className="text-sm text-muted ml-3">{DEMO_USER.phone}</Text>
            </View>
          </View>
        </View>

        {/* Property Info */}
        <View className="mx-6 mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Meu Imóvel</Text>
          <View className="bg-surface rounded-xl p-4 border border-border">
            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 rounded-xl bg-gold/10 items-center justify-center mr-3">
                <IconSymbol name="building.2.fill" size={24} color={colors.gold} />
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">{DEMO_PROPERTY.name}</Text>
                <Text className="text-sm text-muted">{DEMO_PROPERTY.unit} • {DEMO_PROPERTY.tower}</Text>
              </View>
            </View>
            
            <View className="bg-background rounded-lg p-3">
              <View className="flex-row justify-between mb-2">
                <Text className="text-xs text-muted">Área</Text>
                <Text className="text-xs text-foreground font-medium">{DEMO_PROPERTY.area}</Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-xs text-muted">Endereço</Text>
                <Text className="text-xs text-foreground font-medium">{DEMO_PROPERTY.address}</Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-xs text-muted">Cidade</Text>
                <Text className="text-xs text-foreground font-medium">{DEMO_PROPERTY.city}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-xs text-muted">Data de Entrega</Text>
                <Text className="text-xs text-foreground font-medium">{DEMO_PROPERTY.deliveryDate}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Contacts */}
        <View className="mx-6 mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Contatos Importantes</Text>
          <View className="bg-surface rounded-xl border border-border overflow-hidden">
            {DEMO_CONTACTS.map((contact, index) => (
              <TouchableOpacity
                key={contact.id}
                className={`flex-row items-center p-4 ${
                  index < DEMO_CONTACTS.length - 1 ? "border-b border-border" : ""
                }`}
                activeOpacity={0.7}
                onPress={() => handleCall(contact.phone)}
              >
                <View className="w-10 h-10 rounded-full bg-accent/10 items-center justify-center mr-3">
                  <IconSymbol name={contact.icon} size={18} color={colors.accent} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-foreground">{contact.name}</Text>
                  <Text className="text-xs text-muted mt-0.5">{contact.phone}</Text>
                </View>
                <View className="w-8 h-8 rounded-full bg-success/10 items-center justify-center">
                  <IconSymbol name="phone.fill" size={14} color={colors.success} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Documents */}
        <View className="mx-6 mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-foreground">Documentos</Text>
            <TouchableOpacity onPress={handleHaptic}>
              <Text className="text-sm font-medium text-primary">Ver todos</Text>
            </TouchableOpacity>
          </View>
          <View className="bg-surface rounded-xl border border-border overflow-hidden">
            {DEMO_DOCUMENTS.map((doc, index) => (
              <TouchableOpacity
                key={doc.id}
                className={`flex-row items-center p-4 ${
                  index < DEMO_DOCUMENTS.length - 1 ? "border-b border-border" : ""
                }`}
                activeOpacity={0.7}
                onPress={handleHaptic}
              >
                <View className="w-10 h-10 rounded-lg bg-error/10 items-center justify-center mr-3">
                  <IconSymbol name="doc.fill" size={18} color={colors.error} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-foreground">{doc.name}</Text>
                  <Text className="text-xs text-muted mt-0.5">{doc.type} • {doc.size}</Text>
                </View>
                <IconSymbol name="arrow.down.circle.fill" size={22} color={colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View className="mx-6 mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Configurações</Text>
          <View className="bg-surface rounded-xl px-4 border border-border">
            {renderMenuRow(
              "bell.fill",
              "Notificações",
              "Configurar alertas e lembretes",
              () => router.push("/settings/notifications" as any)
            )}
            {renderMenuRow(
              "list.bullet.clipboard.fill",
              "Checklists de Inspeção",
              "Templates e histórico",
              () => router.push("/technician/checklists" as any)
            )}
            {renderSettingRow(
              "moon.fill",
              "Modo Escuro",
              false,
              () => {}
            )}
          </View>
        </View>

        {/* More Options */}
        <View className="mx-6 mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Mais Opções</Text>
          <View className="bg-surface rounded-xl px-4 border border-border">
            {renderMenuRow("info.circle.fill", "Sobre o App", "Versão 1.0.1")}
            {renderMenuRow("doc.text.fill", "Termos de Uso")}
            {renderMenuRow(
              "shield.fill",
              "Política de Privacidade",
              "Saiba como protegemos seus dados",
              () => Linking.openURL("https://8082-i1o3rjmtahni1kytlfwz8-77406fa3.us2.manus.computer/privacy-policy.html")
            )}
            {renderMenuRow("envelope.fill", "Suporte", "Fale conosco")}
          </View>
        </View>

        {/* Logout */}
        <View className="mx-6">
          <TouchableOpacity
            className="bg-error/10 rounded-xl py-4 items-center"
            activeOpacity={0.7}
            onPress={handleHaptic}
          >
            <Text className="text-base font-medium text-error">Sair da Conta</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
