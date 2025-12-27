import { ScrollView, Text, View, TouchableOpacity, Share, Alert, Platform } from "react-native";
import { useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type EventType = "maintenance" | "ticket" | "warranty" | "document" | "inspection";

const EVENT_CONFIG: Record<EventType, { label: string; icon: IconSymbolName; color: string }> = {
  maintenance: { label: "Manutenção", icon: "hammer.fill", color: "primary" },
  ticket: { label: "Assistência Técnica", icon: "wrench.and.screwdriver.fill", color: "warning" },
  warranty: { label: "Garantia", icon: "shield.fill", color: "success" },
  document: { label: "Documento", icon: "doc.fill", color: "accent" },
  inspection: { label: "Vistoria", icon: "magnifyingglass", color: "muted" },
};

// Dados de demonstração
const DEMO_EVENT = {
  id: "1",
  type: "ticket" as EventType,
  title: "Ticket #127 - Vazamento resolvido",
  description: "Reparo da torneira da cozinha concluído e aprovado pelo proprietário. O serviço foi executado pelo técnico João Silva da empresa HidroTech Serviços.",
  date: "23 Dez 2025",
  time: "14:32",
  hash: "a7f3b2c1d4e5f6a7b8c9d0e1f2a3b4c5",
  previousHash: "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b",
  verified: true,
  blockNumber: 1247,
  details: {
    ticketId: "#127",
    category: "Hidráulica",
    location: "Cozinha - Pia principal",
    technician: "João Silva",
    company: "HidroTech Serviços",
    resolution: "Substituição do vedante interno da torneira",
    duration: "2 horas",
    cost: "Coberto pela garantia",
    rating: 5,
    photos: 3,
    signature: "Assinatura digital verificada",
    signatureDate: "23 Dez 2025 14:32:15",
  },
  relatedDocuments: [
    { id: "1", name: "Relatório Técnico", type: "PDF", size: "245 KB" },
    { id: "2", name: "Fotos do Serviço", type: "ZIP", size: "1.2 MB" },
    { id: "3", name: "Termo de Aprovação", type: "PDF", size: "89 KB" },
  ],
  auditTrail: [
    { action: "Registro criado", timestamp: "23 Dez 2025 14:32:15", user: "Sistema" },
    { action: "Hash gerado", timestamp: "23 Dez 2025 14:32:16", user: "Sistema" },
    { action: "Assinatura digital aplicada", timestamp: "23 Dez 2025 14:32:17", user: "Roberto Mendes" },
    { action: "Bloco confirmado", timestamp: "23 Dez 2025 14:32:18", user: "Sistema" },
  ],
};

export default function DossierDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<boolean | null>(null);

  const event = DEMO_EVENT; // Em produção, buscar pelo ID
  const config = EVENT_CONFIG[event.type];

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const getColorValue = (colorName: string) => {
    const colorMap: Record<string, string> = {
      primary: colors.primary,
      warning: colors.warning,
      success: colors.success,
      accent: colors.accent,
      muted: colors.muted,
    };
    return colorMap[colorName] || colors.primary;
  };

  const verifyIntegrity = async () => {
    handleHaptic();
    setVerifying(true);
    setVerificationResult(null);

    // Simular verificação
    await new Promise(resolve => setTimeout(resolve, 2000));

    setVerifying(false);
    setVerificationResult(true);

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleShare = async () => {
    handleHaptic();
    try {
      await Share.share({
        title: "Registro do Dossiê",
        message: `Registro: ${event.title}\nData: ${event.date}\nHash: ${event.hash}\n\nEste registro foi verificado e está íntegro no dossiê jurídico do Manual Deluxe.`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleExport = () => {
    handleHaptic();
    Alert.alert(
      "Exportar Registro",
      "Escolha o formato de exportação:",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "PDF com Certificação", onPress: () => Alert.alert("Sucesso", "PDF gerado com sucesso!") },
        { text: "JSON (Dados Brutos)", onPress: () => Alert.alert("Sucesso", "JSON exportado com sucesso!") },
      ]
    );
  };

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-border">
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center mr-3"
          onPress={() => {
            handleHaptic();
            router.back();
          }}
        >
          <IconSymbol name="chevron.left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground">Detalhe do Registro</Text>
          <Text className="text-xs text-muted">Bloco #{event.blockNumber}</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          onPress={handleShare}
        >
          <IconSymbol name="square.and.arrow.up" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Event Header */}
        <View className="px-4 py-6">
          <View className="flex-row items-center mb-4">
            <View
              className="w-14 h-14 rounded-2xl items-center justify-center mr-4"
              style={{ backgroundColor: `${getColorValue(config.color)}20` }}
            >
              <IconSymbol name={config.icon} size={28} color={getColorValue(config.color)} />
            </View>
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <Text className="text-xs font-medium text-muted mr-2">{config.label}</Text>
                {event.verified && (
                  <View className="flex-row items-center bg-success/10 px-2 py-0.5 rounded-full">
                    <IconSymbol name="checkmark.circle.fill" size={12} color={colors.success} />
                    <Text className="text-xs text-success ml-1">Verificado</Text>
                  </View>
                )}
              </View>
              <Text className="text-lg font-bold text-foreground">{event.title}</Text>
            </View>
          </View>

          <Text className="text-sm text-muted leading-relaxed">{event.description}</Text>

          {/* Date/Time */}
          <View className="flex-row items-center mt-4 gap-4">
            <View className="flex-row items-center">
              <IconSymbol name="calendar" size={14} color={colors.muted} />
              <Text className="text-sm text-muted ml-2">{event.date}</Text>
            </View>
            <View className="flex-row items-center">
              <IconSymbol name="clock.fill" size={14} color={colors.muted} />
              <Text className="text-sm text-muted ml-2">{event.time}</Text>
            </View>
          </View>
        </View>

        {/* Hash Information */}
        <View className="mx-4 mb-4 bg-surface rounded-xl p-4 border border-border">
          <Text className="text-sm font-semibold text-foreground mb-3">Informações de Integridade</Text>
          
          <View className="mb-3">
            <Text className="text-xs text-muted mb-1">Hash do Registro</Text>
            <View className="bg-background rounded-lg p-3 flex-row items-center">
              <IconSymbol name="lock.fill" size={14} color={colors.primary} />
              <Text className="text-xs text-foreground ml-2 font-mono flex-1" numberOfLines={1}>
                {event.hash}
              </Text>
            </View>
          </View>

          <View className="mb-3">
            <Text className="text-xs text-muted mb-1">Hash Anterior (Cadeia)</Text>
            <View className="bg-background rounded-lg p-3 flex-row items-center">
              <IconSymbol name="doc.badge.clock.fill" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-2 font-mono flex-1" numberOfLines={1}>
                {event.previousHash}
              </Text>
            </View>
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            className={`py-3 rounded-xl items-center flex-row justify-center ${
              verifying ? "bg-muted/20" : verificationResult === true ? "bg-success/10" : "bg-primary/10"
            }`}
            activeOpacity={0.7}
            onPress={verifyIntegrity}
            disabled={verifying}
          >
            {verifying ? (
              <>
                <IconSymbol name="arrow.clockwise" size={18} color={colors.muted} />
                <Text className="text-sm font-medium text-muted ml-2">Verificando...</Text>
              </>
            ) : verificationResult === true ? (
              <>
                <IconSymbol name="checkmark.circle.fill" size={18} color={colors.success} />
                <Text className="text-sm font-medium text-success ml-2">Integridade Confirmada</Text>
              </>
            ) : (
              <>
                <IconSymbol name="shield.fill" size={18} color={colors.primary} />
                <Text className="text-sm font-medium text-primary ml-2">Verificar Integridade</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Details */}
        <View className="mx-4 mb-4 bg-surface rounded-xl p-4 border border-border">
          <Text className="text-sm font-semibold text-foreground mb-3">Detalhes do Registro</Text>
          
          {Object.entries(event.details).map(([key, value]) => (
            <View key={key} className="flex-row justify-between py-2 border-b border-border/50">
              <Text className="text-xs text-muted capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</Text>
              <Text className="text-xs text-foreground font-medium text-right flex-1 ml-4">
                {typeof value === "number" && key === "rating" ? "⭐".repeat(value) : String(value)}
              </Text>
            </View>
          ))}
        </View>

        {/* Related Documents */}
        <View className="mx-4 mb-4">
          <Text className="text-sm font-semibold text-foreground mb-3">Documentos Relacionados</Text>
          <View className="bg-surface rounded-xl border border-border overflow-hidden">
            {event.relatedDocuments.map((doc, index) => (
              <TouchableOpacity
                key={doc.id}
                className={`flex-row items-center p-4 ${
                  index < event.relatedDocuments.length - 1 ? "border-b border-border" : ""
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

        {/* Audit Trail */}
        <View className="mx-4 mb-4">
          <Text className="text-sm font-semibold text-foreground mb-3">Trilha de Auditoria</Text>
          <View className="bg-surface rounded-xl p-4 border border-border">
            {event.auditTrail.map((item, index) => (
              <View key={index} className="flex-row mb-3 last:mb-0">
                <View className="w-2 h-2 rounded-full bg-primary mt-1.5 mr-3" />
                <View className="flex-1">
                  <Text className="text-sm text-foreground">{item.action}</Text>
                  <View className="flex-row items-center mt-1">
                    <Text className="text-xs text-muted">{item.timestamp}</Text>
                    <Text className="text-xs text-muted mx-2">•</Text>
                    <Text className="text-xs text-muted">{item.user}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Export Button */}
        <View className="mx-4">
          <TouchableOpacity
            className="bg-primary py-4 rounded-xl items-center flex-row justify-center"
            activeOpacity={0.8}
            onPress={handleExport}
          >
            <IconSymbol name="square.and.arrow.up" size={18} color="#FFFFFF" />
            <Text className="text-base font-semibold text-white ml-2">Exportar Registro</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
