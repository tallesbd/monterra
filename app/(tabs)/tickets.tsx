import { ScrollView, Text, View, TouchableOpacity, TextInput, Modal, Alert, Platform } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Status dos tickets
type TicketStatus = "open" | "in_progress" | "resolved";

const STATUS_CONFIG: Record<TicketStatus, { label: string; color: string; bgColor: string }> = {
  open: { label: "Aberto", color: "text-warning", bgColor: "bg-warning/10" },
  in_progress: { label: "Em Andamento", color: "text-accent", bgColor: "bg-accent/10" },
  resolved: { label: "Resolvido", color: "text-success", bgColor: "bg-success/10" },
};

const PRIORITY_CONFIG = {
  low: { label: "Baixa", color: "text-muted" },
  medium: { label: "Média", color: "text-warning" },
  high: { label: "Alta", color: "text-error" },
};

const CATEGORIES = [
  { id: "hydraulic", name: "Hidráulica", icon: "drop.fill" as IconSymbolName },
  { id: "electrical", name: "Elétrica", icon: "bolt.fill" as IconSymbolName },
  { id: "finishes", name: "Acabamentos", icon: "paintbrush.fill" as IconSymbolName },
  { id: "hvac", name: "Climatização", icon: "thermometer" as IconSymbolName },
  { id: "security", name: "Segurança", icon: "shield.fill" as IconSymbolName },
  { id: "other", name: "Outros", icon: "ellipsis" as IconSymbolName },
];

// Dados de demonstração
const INITIAL_TICKETS = [
  {
    id: "127",
    title: "Vazamento na torneira da cozinha",
    description: "A torneira da pia da cozinha está pingando constantemente",
    category: "hydraulic",
    status: "resolved" as TicketStatus,
    priority: "medium" as "low" | "medium" | "high",
    createdAt: "20 Dez 2025",
    updatedAt: "23 Dez 2025",
    photos: 2,
  },
  {
    id: "128",
    title: "Ar-condicionado não gela",
    description: "O ar-condicionado do quarto principal não está gelando adequadamente",
    category: "hvac",
    status: "in_progress" as TicketStatus,
    priority: "high" as const,
    createdAt: "22 Dez 2025",
    updatedAt: "24 Dez 2025",
    photos: 1,
  },
  {
    id: "129",
    title: "Tomada com mau contato",
    description: "Tomada da sala de estar com mau contato, solta faíscas",
    category: "electrical",
    status: "open" as TicketStatus,
    priority: "high" as const,
    createdAt: "24 Dez 2025",
    updatedAt: "24 Dez 2025",
    photos: 0,
  },
];

export default function TicketsScreen() {
  const colors = useColors();
  const [selectedTab, setSelectedTab] = useState<"all" | TicketStatus>("all");
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium" as "low" | "medium" | "high",
  });

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const filteredTickets = selectedTab === "all" 
    ? tickets 
    : tickets.filter(t => t.status === selectedTab);

  const getStatusCount = (status: TicketStatus) => tickets.filter(t => t.status === status).length;

  const getCategoryIcon = (categoryId: string): IconSymbolName => {
    return CATEGORIES.find(c => c.id === categoryId)?.icon || "ellipsis";
  };

  const handleCreateTicket = () => {
    if (!newTicket.title.trim() || !newTicket.category) {
      Alert.alert("Campos obrigatórios", "Por favor, preencha o título e selecione uma categoria.");
      return;
    }

    const ticket = {
      id: String(Date.now()).slice(-6),
      title: newTicket.title,
      description: newTicket.description,
      category: newTicket.category,
      status: "open" as TicketStatus,
      priority: newTicket.priority,
      createdAt: new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }),
      updatedAt: new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }),
      photos: 0,
    };

    setTickets([ticket, ...tickets]);
    setNewTicket({ title: "", description: "", category: "", priority: "medium" });
    setShowNewTicketModal(false);
    
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const navigateToTicket = (id: string) => {
    handleHaptic();
    router.push(`/ticket/${id}`);
  };

  const renderTicketCard = (ticket: typeof INITIAL_TICKETS[0]) => {
    const statusConfig = STATUS_CONFIG[ticket.status];
    const priorityConfig = PRIORITY_CONFIG[ticket.priority];

    return (
      <TouchableOpacity
        key={ticket.id}
        className="bg-surface rounded-xl p-4 border border-border mb-3"
        activeOpacity={0.7}
        onPress={() => navigateToTicket(ticket.id)}
      >
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-row items-center flex-1">
            <View className="w-10 h-10 rounded-lg bg-primary/10 items-center justify-center mr-3">
              <IconSymbol name={getCategoryIcon(ticket.category)} size={20} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
                {ticket.title}
              </Text>
              <Text className="text-xs text-muted mt-0.5">#{ticket.id}</Text>
            </View>
          </View>
          <View className={`px-2 py-1 rounded-full ${statusConfig.bgColor}`}>
            <Text className={`text-xs font-medium ${statusConfig.color}`}>{statusConfig.label}</Text>
          </View>
        </View>

        <Text className="text-sm text-muted mb-3" numberOfLines={2}>{ticket.description}</Text>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center">
              <IconSymbol name="clock.fill" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-1">{ticket.updatedAt}</Text>
            </View>
            {ticket.photos > 0 && (
              <View className="flex-row items-center">
                <IconSymbol name="photo.fill" size={14} color={colors.muted} />
                <Text className="text-xs text-muted ml-1">{ticket.photos}</Text>
              </View>
            )}
          </View>
          <Text className={`text-xs font-medium ${priorityConfig.color}`}>
            Prioridade {priorityConfig.label}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-6 pt-4 pb-4">
        <Text className="text-2xl font-bold text-foreground">Assistência Técnica</Text>
        <Text className="text-sm text-muted mt-1">Gerencie seus chamados de manutenção</Text>
      </View>

      {/* Stats */}
      <View className="flex-row px-6 mb-4 gap-3">
        <View className="flex-1 bg-warning/10 rounded-xl p-3 items-center">
          <Text className="text-xl font-bold text-warning">{getStatusCount("open")}</Text>
          <Text className="text-xs text-muted mt-1">Abertos</Text>
        </View>
        <View className="flex-1 bg-accent/10 rounded-xl p-3 items-center">
          <Text className="text-xl font-bold text-accent">{getStatusCount("in_progress")}</Text>
          <Text className="text-xs text-muted mt-1">Em Andamento</Text>
        </View>
        <View className="flex-1 bg-success/10 rounded-xl p-3 items-center">
          <Text className="text-xl font-bold text-success">{getStatusCount("resolved")}</Text>
          <Text className="text-xs text-muted mt-1">Resolvidos</Text>
        </View>
      </View>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 8 }}
        className="mb-4"
      >
        {[
          { id: "all", label: "Todos" },
          { id: "open", label: "Abertos" },
          { id: "in_progress", label: "Em Andamento" },
          { id: "resolved", label: "Resolvidos" },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            className={`px-4 py-2 rounded-full border ${
              selectedTab === tab.id
                ? "bg-primary border-primary"
                : "bg-surface border-border"
            }`}
            activeOpacity={0.7}
            onPress={() => {
              handleHaptic();
              setSelectedTab(tab.id as typeof selectedTab);
            }}
          >
            <Text
              className={`text-sm font-medium ${
                selectedTab === tab.id ? "text-white" : "text-muted"
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tickets List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
      >
        {filteredTickets.length > 0 ? (
          filteredTickets.map(renderTicketCard)
        ) : (
          <View className="items-center py-12">
            <IconSymbol name="checkmark.circle.fill" size={48} color={colors.success} />
            <Text className="text-base text-muted mt-4">Nenhum ticket encontrado</Text>
            <Text className="text-sm text-muted mt-1">Você está em dia!</Text>
          </View>
        )}
      </ScrollView>

      {/* FAB - New Ticket */}
      <TouchableOpacity
        className="absolute bottom-24 right-6 w-14 h-14 bg-primary rounded-full items-center justify-center shadow-lg"
        activeOpacity={0.8}
        onPress={() => {
          handleHaptic();
          setShowNewTicketModal(true);
        }}
        style={{
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <IconSymbol name="plus" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* New Ticket Modal */}
      <Modal
        visible={showNewTicketModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNewTicketModal(false)}
      >
        <View className="flex-1 bg-background">
          {/* Modal Header */}
          <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
            <TouchableOpacity onPress={() => setShowNewTicketModal(false)}>
              <Text className="text-base text-muted">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-foreground">Novo Ticket</Text>
            <TouchableOpacity onPress={handleCreateTicket}>
              <Text className="text-base font-semibold text-primary">Criar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1 px-6 pt-6">
            {/* Title */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-foreground mb-2">Título *</Text>
              <TextInput
                className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground"
                placeholder="Descreva o problema brevemente"
                placeholderTextColor={colors.muted}
                value={newTicket.title}
                onChangeText={(text) => setNewTicket({ ...newTicket, title: text })}
                returnKeyType="next"
              />
            </View>

            {/* Category */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-foreground mb-2">Categoria *</Text>
              <View className="flex-row flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    className={`flex-row items-center px-4 py-2 rounded-full border ${
                      newTicket.category === category.id
                        ? "bg-primary border-primary"
                        : "bg-surface border-border"
                    }`}
                    activeOpacity={0.7}
                    onPress={() => {
                      handleHaptic();
                      setNewTicket({ ...newTicket, category: category.id });
                    }}
                  >
                    <IconSymbol
                      name={category.icon}
                      size={16}
                      color={newTicket.category === category.id ? "#FFFFFF" : colors.muted}
                    />
                    <Text
                      className={`ml-2 text-sm font-medium ${
                        newTicket.category === category.id ? "text-white" : "text-muted"
                      }`}
                    >
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Description */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-foreground mb-2">Descrição</Text>
              <TextInput
                className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[120px]"
                placeholder="Descreva o problema em detalhes..."
                placeholderTextColor={colors.muted}
                value={newTicket.description}
                onChangeText={(text) => setNewTicket({ ...newTicket, description: text })}
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* Priority */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-foreground mb-2">Prioridade</Text>
              <View className="flex-row gap-2">
                {(["low", "medium", "high"] as const).map((priority) => (
                  <TouchableOpacity
                    key={priority}
                    className={`flex-1 py-3 rounded-xl border items-center ${
                      newTicket.priority === priority
                        ? "bg-primary border-primary"
                        : "bg-surface border-border"
                    }`}
                    activeOpacity={0.7}
                    onPress={() => {
                      handleHaptic();
                      setNewTicket({ ...newTicket, priority });
                    }}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        newTicket.priority === priority ? "text-white" : "text-muted"
                      }`}
                    >
                      {PRIORITY_CONFIG[priority].label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Photo Upload Placeholder */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-foreground mb-2">Fotos</Text>
              <TouchableOpacity
                className="bg-surface rounded-xl border border-dashed border-border p-6 items-center"
                activeOpacity={0.7}
                onPress={handleHaptic}
              >
                <IconSymbol name="camera.fill" size={32} color={colors.muted} />
                <Text className="text-sm text-muted mt-2">Adicionar fotos do problema</Text>
                <Text className="text-xs text-muted mt-1">Até 5 fotos</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
