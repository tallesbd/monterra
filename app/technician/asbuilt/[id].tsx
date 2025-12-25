import { ScrollView, Text, View, TouchableOpacity, Platform, Alert, Image, Share } from "react-native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type AsBuiltStatus = "draft" | "pending_review" | "approved" | "rejected";
type AsBuiltCategory = "hydraulic" | "electrical" | "hvac" | "finishes" | "structure";

interface AsBuiltPhoto {
  id: string;
  uri: string;
  timestamp: string;
  description?: string;
  location?: { latitude: number; longitude: number };
}

interface AsBuiltDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
}

interface AsBuiltRecord {
  id: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  location: string;
  category: AsBuiltCategory;
  status: AsBuiltStatus;
  createdAt: string;
  updatedAt: string;
  technician: {
    name: string;
    company: string;
    id: string;
  };
  ticketId?: string;
  photos: AsBuiltPhoto[];
  documents: AsBuiltDocument[];
  technicalNotes: string;
  materialsUsed: string[];
  linkedManualSection?: string;
  reviewNotes?: string;
  approvedBy?: string;
  approvedAt?: string;
  signature?: {
    hash: string;
    timestamp: string;
  };
}

// Configurações
const STATUS_CONFIG: Record<AsBuiltStatus, { label: string; color: string; bgColor: string; icon: IconSymbolName }> = {
  draft: { label: "Rascunho", color: "muted", bgColor: "bg-muted/10", icon: "doc.fill" },
  pending_review: { label: "Aguardando Revisão", color: "warning", bgColor: "bg-warning/10", icon: "clock.fill" },
  approved: { label: "Aprovado", color: "success", bgColor: "bg-success/10", icon: "checkmark.circle.fill" },
  rejected: { label: "Rejeitado", color: "error", bgColor: "bg-error/10", icon: "xmark.circle.fill" },
};

const CATEGORY_CONFIG: Record<AsBuiltCategory, { label: string; icon: IconSymbolName; color: string }> = {
  hydraulic: { label: "Hidráulica", icon: "drop.fill", color: "accent" },
  electrical: { label: "Elétrica", icon: "bolt.fill", color: "warning" },
  hvac: { label: "Climatização", icon: "thermometer", color: "primary" },
  finishes: { label: "Acabamentos", icon: "paintbrush.fill", color: "success" },
  structure: { label: "Estrutura", icon: "building.2.fill", color: "muted" },
};

// Dados de demonstração
const DEMO_RECORD: AsBuiltRecord = {
  id: "asb-001",
  title: "Instalação de ponto de água - Cozinha",
  description: "Novo ponto de água instalado para máquina de lavar louça. Tubulação em PPR 25mm com registro de esfera.",
  property: "Edifício Grand Palais",
  unit: "Apt 1502",
  location: "Cozinha - Parede lateral esquerda",
  category: "hydraulic",
  status: "approved",
  createdAt: "20 Dez 2025, 14:30",
  updatedAt: "22 Dez 2025, 10:15",
  technician: {
    name: "João Silva",
    company: "HidroTech Serviços",
    id: "TECH-001",
  },
  ticketId: "125",
  photos: [
    { id: "1", uri: "https://via.placeholder.com/300", timestamp: "20 Dez, 14:35", description: "Marcação do ponto" },
    { id: "2", uri: "https://via.placeholder.com/300", timestamp: "20 Dez, 15:00", description: "Abertura da parede" },
    { id: "3", uri: "https://via.placeholder.com/300", timestamp: "20 Dez, 16:30", description: "Tubulação instalada" },
    { id: "4", uri: "https://via.placeholder.com/300", timestamp: "20 Dez, 17:00", description: "Teste de pressão" },
  ],
  documents: [
    { id: "1", name: "Diagrama_Hidraulico.pdf", type: "pdf", size: "1.2 MB", uploadedAt: "20 Dez 2025" },
    { id: "2", name: "Especificacao_Materiais.pdf", type: "pdf", size: "450 KB", uploadedAt: "20 Dez 2025" },
  ],
  technicalNotes: "Tubulação PPR 25mm soldada a quente. Registro de esfera 3/4\" instalado para isolamento. Teste de pressão realizado a 6 bar por 30 minutos sem vazamentos.",
  materialsUsed: [
    "Tubo PPR 25mm (3m)",
    "Conexões PPR 25mm (joelho, tê)",
    "Registro de esfera 3/4\"",
    "Fita veda rosca",
    "Abraçadeiras metálicas",
  ],
  linkedManualSection: "Instalações Hidráulicas - Água Fria",
  reviewNotes: "Registro aprovado. Documentação completa e conforme padrões técnicos.",
  approvedBy: "Eng. Carlos Mendes - CREA 12345",
  approvedAt: "22 Dez 2025, 10:15",
  signature: {
    hash: "A1B2C3D4E5F6",
    timestamp: "20 Dez 2025, 17:30",
  },
};

export default function AsBuiltDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const [record] = useState(DEMO_RECORD);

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
      error: colors.error,
    };
    return colorMap[colorName] || colors.primary;
  };

  const handleShare = async () => {
    handleHaptic();
    try {
      await Share.share({
        message: `Registro As-Built: ${record.title}\n\nEmpreendimento: ${record.property}\nUnidade: ${record.unit}\nStatus: ${STATUS_CONFIG[record.status].label}\n\nHash de Assinatura: ${record.signature?.hash}`,
        title: "Compartilhar Registro As-Built",
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleExport = () => {
    handleHaptic();
    Alert.alert(
      "Exportar Relatório",
      "O relatório As-Built será gerado em PDF com todas as fotos e documentos anexados.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Exportar PDF", onPress: () => Alert.alert("Sucesso", "Relatório exportado com sucesso!") },
      ]
    );
  };

  const handleSubmitForReview = () => {
    handleHaptic();
    Alert.alert(
      "Enviar para Revisão",
      "O registro será enviado para aprovação do engenheiro responsável.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Enviar", onPress: () => Alert.alert("Sucesso", "Registro enviado para revisão!") },
      ]
    );
  };

  const statusConfig = STATUS_CONFIG[record.status];
  const categoryConfig = CATEGORY_CONFIG[record.category];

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
          <Text className="text-lg font-semibold text-foreground">Registro As-Built</Text>
          <Text className="text-xs text-muted">{record.id}</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center mr-2"
          onPress={handleShare}
        >
          <IconSymbol name="square.and.arrow.up" size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
          onPress={handleExport}
        >
          <IconSymbol name="arrow.down.circle.fill" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Status & Category */}
        <View className="mx-4 mt-4 flex-row items-center gap-2">
          <View className={`flex-row items-center px-3 py-1.5 rounded-full ${statusConfig.bgColor}`}>
            <IconSymbol name={statusConfig.icon} size={14} color={getColorValue(statusConfig.color)} />
            <Text className={`text-sm font-medium text-${statusConfig.color} ml-1`}>
              {statusConfig.label}
            </Text>
          </View>
          <View className="flex-row items-center px-3 py-1.5 rounded-full bg-surface border border-border">
            <IconSymbol name={categoryConfig.icon} size={14} color={getColorValue(categoryConfig.color)} />
            <Text className="text-sm font-medium text-foreground ml-1">{categoryConfig.label}</Text>
          </View>
        </View>

        {/* Title & Description */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-2">{record.title}</Text>
          <Text className="text-sm text-muted">{record.description}</Text>
          
          {record.ticketId && (
            <TouchableOpacity
              className="flex-row items-center mt-3 pt-3 border-t border-border"
              onPress={() => {
                handleHaptic();
                router.push(`/technician/ticket/${record.ticketId}` as any);
              }}
            >
              <IconSymbol name="link" size={14} color={colors.primary} />
              <Text className="text-sm text-primary ml-2">Ticket #{record.ticketId}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Location */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="building.2.fill" size={16} color={colors.primary} />
            <Text className="text-sm font-medium text-foreground ml-2">Localização</Text>
          </View>
          <Text className="text-sm text-foreground">{record.property}</Text>
          <Text className="text-sm text-muted">{record.unit}</Text>
          <Text className="text-sm text-muted mt-1">{record.location}</Text>
        </View>

        {/* Photos */}
        <View className="mt-4">
          <View className="flex-row items-center justify-between px-4 mb-3">
            <Text className="text-sm font-medium text-foreground">Fotos ({record.photos.length})</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            <View className="flex-row gap-3">
              {record.photos.map((photo, index) => (
                <View key={photo.id} className="w-36">
                  <Image
                    source={{ uri: photo.uri }}
                    className="w-36 h-36 rounded-xl"
                    resizeMode="cover"
                  />
                  <Text className="text-xs text-muted mt-1">{index + 1}. {photo.description}</Text>
                  <Text className="text-xs text-muted">{photo.timestamp}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Technical Notes */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="doc.text.fill" size={16} color={colors.accent} />
            <Text className="text-sm font-medium text-foreground ml-2">Notas Técnicas</Text>
          </View>
          <Text className="text-sm text-muted">{record.technicalNotes}</Text>
        </View>

        {/* Materials Used */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-3">
            <IconSymbol name="wrench.and.screwdriver.fill" size={16} color={colors.warning} />
            <Text className="text-sm font-medium text-foreground ml-2">Materiais Utilizados</Text>
          </View>
          {record.materialsUsed.map((material, index) => (
            <View key={index} className="flex-row items-center mb-2">
              <View className="w-1.5 h-1.5 rounded-full bg-muted mr-2" />
              <Text className="text-sm text-muted">{material}</Text>
            </View>
          ))}
        </View>

        {/* Documents */}
        {record.documents.length > 0 && (
          <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
            <View className="flex-row items-center mb-3">
              <IconSymbol name="folder.fill" size={16} color={colors.primary} />
              <Text className="text-sm font-medium text-foreground ml-2">Documentos Anexados</Text>
            </View>
            {record.documents.map((doc) => (
              <TouchableOpacity
                key={doc.id}
                className="flex-row items-center py-2 border-b border-border last:border-b-0"
                activeOpacity={0.7}
              >
                <IconSymbol name="doc.fill" size={18} color={colors.error} />
                <View className="flex-1 ml-3">
                  <Text className="text-sm text-foreground">{doc.name}</Text>
                  <Text className="text-xs text-muted">{doc.size} • {doc.uploadedAt}</Text>
                </View>
                <IconSymbol name="arrow.down.circle.fill" size={18} color={colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Linked Manual Section */}
        {record.linkedManualSection && (
          <View className="mx-4 mt-4 bg-primary/10 rounded-xl p-4 border border-primary/20">
            <View className="flex-row items-center">
              <IconSymbol name="book.fill" size={16} color={colors.primary} />
              <Text className="text-sm font-medium text-primary ml-2">Vinculado ao Manual</Text>
            </View>
            <Text className="text-sm text-muted mt-2">{record.linkedManualSection}</Text>
          </View>
        )}

        {/* Technician Info */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="person.fill" size={16} color={colors.muted} />
            <Text className="text-sm font-medium text-foreground ml-2">Técnico Responsável</Text>
          </View>
          <Text className="text-sm text-foreground">{record.technician.name}</Text>
          <Text className="text-xs text-muted">{record.technician.company}</Text>
          <Text className="text-xs text-muted">ID: {record.technician.id}</Text>
        </View>

        {/* Signature */}
        {record.signature && (
          <View className="mx-4 mt-4 bg-success/10 rounded-xl p-4 border border-success/20">
            <View className="flex-row items-center mb-2">
              <IconSymbol name="checkmark.seal.fill" size={16} color={colors.success} />
              <Text className="text-sm font-medium text-success ml-2">Assinatura Digital</Text>
            </View>
            <Text className="text-xs text-muted">Hash: {record.signature.hash}</Text>
            <Text className="text-xs text-muted">Assinado em: {record.signature.timestamp}</Text>
          </View>
        )}

        {/* Approval Info */}
        {record.status === "approved" && record.approvedBy && (
          <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
            <View className="flex-row items-center mb-2">
              <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
              <Text className="text-sm font-medium text-foreground ml-2">Aprovação</Text>
            </View>
            <Text className="text-sm text-foreground">{record.approvedBy}</Text>
            <Text className="text-xs text-muted">{record.approvedAt}</Text>
            {record.reviewNotes && (
              <Text className="text-sm text-muted mt-2 italic">"{record.reviewNotes}"</Text>
            )}
          </View>
        )}

        {/* Timestamps */}
        <View className="mx-4 mt-4 mb-4">
          <Text className="text-xs text-muted text-center">
            Criado em {record.createdAt} • Atualizado em {record.updatedAt}
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      {record.status === "draft" && (
        <View className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-background border-t border-border flex-row gap-3">
          <TouchableOpacity
            className="flex-1 bg-surface py-4 rounded-xl items-center border border-border"
            activeOpacity={0.8}
            onPress={() => {
              handleHaptic();
              router.push(`/technician/new-asbuilt?edit=${record.id}` as any);
            }}
          >
            <Text className="text-base font-medium text-foreground">Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 bg-primary py-4 rounded-xl items-center"
            activeOpacity={0.8}
            onPress={handleSubmitForReview}
          >
            <Text className="text-base font-semibold text-white">Enviar para Revisão</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScreenContainer>
  );
}
