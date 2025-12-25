import { ScrollView, Text, View, TouchableOpacity, TextInput, Modal, Alert, Platform, Image } from "react-native";
import { useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type TicketStatus = "open" | "in_progress" | "resolved";
type TimelineEventType = "created" | "assigned" | "inspection" | "execution" | "photo" | "comment" | "resolved" | "approved";

interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  description: string;
  date: string;
  time: string;
  user?: string;
  photos?: string[];
}

const STATUS_CONFIG: Record<TicketStatus, { label: string; color: string; bgColor: string; icon: IconSymbolName }> = {
  open: { label: "Aberto", color: "text-warning", bgColor: "bg-warning/10", icon: "exclamationmark.circle.fill" },
  in_progress: { label: "Em Andamento", color: "text-accent", bgColor: "bg-accent/10", icon: "hourglass" },
  resolved: { label: "Resolvido", color: "text-success", bgColor: "bg-success/10", icon: "checkmark.circle.fill" },
};

const EVENT_CONFIG: Record<TimelineEventType, { icon: IconSymbolName; color: string }> = {
  created: { icon: "plus", color: "primary" },
  assigned: { icon: "person.fill", color: "accent" },
  inspection: { icon: "magnifyingglass", color: "warning" },
  execution: { icon: "hammer.fill", color: "primary" },
  photo: { icon: "camera.fill", color: "muted" },
  comment: { icon: "ellipsis", color: "muted" },
  resolved: { icon: "checkmark", color: "success" },
  approved: { icon: "checkmark.circle.fill", color: "success" },
};

// Dados de demonstração
const DEMO_TICKET = {
  id: "127",
  title: "Vazamento na torneira da cozinha",
  description: "A torneira da pia da cozinha está pingando constantemente, mesmo quando totalmente fechada. O vazamento começou há aproximadamente 3 dias e está piorando progressivamente.",
  category: "hydraulic",
  categoryName: "Hidráulica",
  status: "resolved" as TicketStatus,
  priority: "medium",
  priorityLabel: "Média",
  createdAt: "20 Dez 2025",
  updatedAt: "23 Dez 2025",
  location: "Cozinha - Pia principal",
  technician: {
    name: "João Silva",
    phone: "+55 11 98765-4321",
    company: "HidroTech Serviços",
  },
  photos: [
    "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400",
    "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400",
  ],
  timeline: [
    {
      id: "1",
      type: "created" as TimelineEventType,
      title: "Ticket criado",
      description: "Chamado aberto pelo proprietário",
      date: "20 Dez 2025",
      time: "09:15",
      user: "Roberto Mendes",
    },
    {
      id: "2",
      type: "assigned" as TimelineEventType,
      title: "Técnico atribuído",
      description: "João Silva foi designado para o atendimento",
      date: "20 Dez 2025",
      time: "10:30",
      user: "Sistema",
    },
    {
      id: "3",
      type: "inspection" as TimelineEventType,
      title: "Vistoria realizada",
      description: "Identificado desgaste no vedante interno da torneira. Necessária substituição da peça.",
      date: "21 Dez 2025",
      time: "14:00",
      user: "João Silva",
    },
    {
      id: "4",
      type: "execution" as TimelineEventType,
      title: "Reparo executado",
      description: "Vedante substituído e torneira testada. Funcionamento normalizado.",
      date: "23 Dez 2025",
      time: "11:30",
      user: "João Silva",
      photos: ["photo1.jpg", "photo2.jpg"],
    },
    {
      id: "5",
      type: "resolved" as TimelineEventType,
      title: "Serviço concluído",
      description: "Reparo finalizado e aguardando aprovação do proprietário",
      date: "23 Dez 2025",
      time: "12:00",
      user: "João Silva",
    },
    {
      id: "6",
      type: "approved" as TimelineEventType,
      title: "Aprovado pelo proprietário",
      description: "Serviço aprovado e ticket encerrado",
      date: "23 Dez 2025",
      time: "14:32",
      user: "Roberto Mendes",
    },
  ],
};

export default function TicketDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);

  const ticket = DEMO_TICKET; // Em produção, buscar pelo ID

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleApprove = () => {
    handleHaptic();
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setShowApprovalModal(false);
    Alert.alert("Sucesso", "Serviço aprovado com sucesso! O ticket foi encerrado.");
  };

  const handleReject = () => {
    handleHaptic();
    Alert.alert(
      "Rejeitar Serviço",
      "Tem certeza que deseja rejeitar este serviço? O técnico será notificado.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Rejeitar", style: "destructive", onPress: () => {
          setShowApprovalModal(false);
          Alert.alert("Serviço Rejeitado", "O técnico foi notificado e retornará para correção.");
        }},
      ]
    );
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

  const statusConfig = STATUS_CONFIG[ticket.status];

  const renderTimelineEvent = (event: TimelineEvent, index: number) => {
    const config = EVENT_CONFIG[event.type];
    const isLast = index === ticket.timeline.length - 1;

    return (
      <View key={event.id} className="flex-row">
        {/* Timeline Line */}
        <View className="items-center mr-4">
          <View
            className="w-8 h-8 rounded-full items-center justify-center"
            style={{ backgroundColor: `${getColorValue(config.color)}20` }}
          >
            <IconSymbol name={config.icon} size={14} color={getColorValue(config.color)} />
          </View>
          {!isLast && (
            <View className="w-0.5 flex-1 bg-border my-1" style={{ minHeight: 20 }} />
          )}
        </View>

        {/* Event Content */}
        <View className={`flex-1 pb-4 ${isLast ? "" : ""}`}>
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-sm font-semibold text-foreground">{event.title}</Text>
            <Text className="text-xs text-muted">{event.time}</Text>
          </View>
          <Text className="text-xs text-muted mb-1">{event.date}</Text>
          <Text className="text-sm text-muted">{event.description}</Text>
          {event.user && (
            <View className="flex-row items-center mt-2">
              <IconSymbol name="person.fill" size={12} color={colors.muted} />
              <Text className="text-xs text-muted ml-1">{event.user}</Text>
            </View>
          )}
          {event.photos && event.photos.length > 0 && (
            <View className="flex-row mt-2 gap-2">
              <View className="w-16 h-16 rounded-lg bg-surface border border-border items-center justify-center">
                <IconSymbol name="photo.fill" size={20} color={colors.muted} />
                <Text className="text-xs text-muted mt-1">{event.photos.length}</Text>
              </View>
            </View>
          )}
        </View>
      </View>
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
          <Text className="text-lg font-semibold text-foreground">Ticket #{ticket.id}</Text>
          <Text className="text-xs text-muted">{ticket.categoryName}</Text>
        </View>
        <View className={`px-3 py-1.5 rounded-full ${statusConfig.bgColor}`}>
          <Text className={`text-xs font-medium ${statusConfig.color}`}>{statusConfig.label}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: ticket.status === "resolved" ? 100 : 24 }}
      >
        {/* Ticket Info */}
        <View className="px-4 py-4">
          <Text className="text-xl font-bold text-foreground mb-2">{ticket.title}</Text>
          <Text className="text-sm text-muted leading-relaxed">{ticket.description}</Text>

          {/* Meta Info */}
          <View className="flex-row flex-wrap gap-3 mt-4">
            <View className="flex-row items-center bg-surface px-3 py-2 rounded-lg border border-border">
              <IconSymbol name="location.fill" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-2">{ticket.location}</Text>
            </View>
            <View className="flex-row items-center bg-surface px-3 py-2 rounded-lg border border-border">
              <IconSymbol name="exclamationmark.triangle.fill" size={14} color={colors.warning} />
              <Text className="text-xs text-muted ml-2">Prioridade {ticket.priorityLabel}</Text>
            </View>
            <View className="flex-row items-center bg-surface px-3 py-2 rounded-lg border border-border">
              <IconSymbol name="calendar" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-2">{ticket.createdAt}</Text>
            </View>
          </View>
        </View>

        {/* Photos */}
        {ticket.photos.length > 0 && (
          <View className="px-4 mb-4">
            <Text className="text-sm font-semibold text-foreground mb-3">Fotos do Problema</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-3">
                {ticket.photos.map((photo, index) => (
                  <TouchableOpacity key={index} activeOpacity={0.8} onPress={handleHaptic}>
                    <Image
                      source={{ uri: photo }}
                      className="w-32 h-32 rounded-xl"
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Technician */}
        {ticket.technician && (
          <View className="mx-4 mb-4 bg-surface rounded-xl p-4 border border-border">
            <Text className="text-sm font-semibold text-foreground mb-3">Técnico Responsável</Text>
            <View className="flex-row items-center">
              <View className="w-12 h-12 rounded-full bg-primary items-center justify-center mr-3">
                <Text className="text-lg font-bold text-white">
                  {ticket.technician.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">{ticket.technician.name}</Text>
                <Text className="text-xs text-muted">{ticket.technician.company}</Text>
              </View>
              <TouchableOpacity
                className="w-10 h-10 rounded-full bg-success/10 items-center justify-center"
                onPress={handleHaptic}
              >
                <IconSymbol name="phone.fill" size={18} color={colors.success} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Timeline */}
        <View className="px-4">
          <Text className="text-sm font-semibold text-foreground mb-4">Histórico</Text>
          <View className="bg-surface rounded-xl p-4 border border-border">
            {ticket.timeline.map((event, index) => renderTimelineEvent(event, index))}
          </View>
        </View>
      </ScrollView>

      {/* Approval Button (only for resolved tickets awaiting approval) */}
      {ticket.status === "resolved" && (
        <View className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-background border-t border-border">
          <TouchableOpacity
            className="bg-primary py-4 rounded-xl items-center"
            activeOpacity={0.8}
            onPress={() => {
              handleHaptic();
              setShowApprovalModal(true);
            }}
          >
            <Text className="text-base font-semibold text-white">Aprovar Serviço</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Approval Modal */}
      <Modal
        visible={showApprovalModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowApprovalModal(false)}
      >
        <View className="flex-1 bg-background">
          {/* Modal Header */}
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
            <TouchableOpacity onPress={() => setShowApprovalModal(false)}>
              <Text className="text-base text-muted">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-foreground">Aprovar Serviço</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView className="flex-1 px-6 pt-6">
            {/* Success Icon */}
            <View className="items-center mb-6">
              <View className="w-20 h-20 rounded-full bg-success/10 items-center justify-center">
                <IconSymbol name="checkmark.circle.fill" size={48} color={colors.success} />
              </View>
              <Text className="text-lg font-semibold text-foreground mt-4">Serviço Concluído</Text>
              <Text className="text-sm text-muted mt-1 text-center">
                O técnico finalizou o reparo. Por favor, avalie o serviço.
              </Text>
            </View>

            {/* Rating */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-foreground mb-3">Avaliação</Text>
              <View className="flex-row justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => {
                      handleHaptic();
                      setRating(star);
                    }}
                  >
                    <IconSymbol
                      name={star <= rating ? "star.fill" : "star"}
                      size={36}
                      color={star <= rating ? colors.gold : colors.border}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Comment */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-foreground mb-2">Comentário (opcional)</Text>
              <TextInput
                className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[100px]"
                placeholder="Deixe um comentário sobre o serviço..."
                placeholderTextColor={colors.muted}
                value={comment}
                onChangeText={setComment}
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* Actions */}
            <View className="gap-3 mb-8">
              <TouchableOpacity
                className="bg-primary py-4 rounded-xl items-center"
                activeOpacity={0.8}
                onPress={handleApprove}
              >
                <Text className="text-base font-semibold text-white">Confirmar Aprovação</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                className="bg-error/10 py-4 rounded-xl items-center"
                activeOpacity={0.8}
                onPress={handleReject}
              >
                <Text className="text-base font-semibold text-error">Rejeitar Serviço</Text>
              </TouchableOpacity>
            </View>

            {/* Info */}
            <View className="bg-surface rounded-xl p-4 border border-border mb-6">
              <View className="flex-row items-start">
                <IconSymbol name="info.circle.fill" size={18} color={colors.accent} />
                <Text className="text-xs text-muted ml-2 flex-1">
                  Ao aprovar o serviço, um registro será adicionado ao seu dossiê jurídico com 
                  assinatura digital, garantindo a rastreabilidade e validade legal do processo.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
