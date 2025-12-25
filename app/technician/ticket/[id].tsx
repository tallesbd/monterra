import { ScrollView, Text, View, TouchableOpacity, Platform, Alert, Image, TextInput, Modal } from "react-native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
interface TimelineEvent {
  id: string;
  type: "created" | "assigned" | "started" | "photo_added" | "note_added" | "completed" | "approved";
  title: string;
  description?: string;
  timestamp: string;
  user: string;
}

interface Photo {
  id: string;
  uri: string;
  timestamp: string;
  category: "before" | "during" | "after";
  location?: { latitude: number; longitude: number };
}

// Dados de demonstração
const DEMO_TICKET = {
  id: "128",
  title: "Infiltração no teto do banheiro",
  description: "Manchas de umidade aparecendo no teto do banheiro social. Parece estar piorando com as chuvas recentes.",
  property: "Edifício Grand Palais",
  unit: "Apt 1502",
  location: "Banheiro Social - Teto",
  priority: "high" as const,
  status: "in_progress" as const,
  category: "Hidráulica",
  createdAt: "23 Dez 2025, 14:30",
  owner: {
    name: "Maria Santos",
    phone: "+55 11 98765-1234",
    email: "maria.santos@email.com",
  },
  timeline: [
    { id: "1", type: "created" as const, title: "Ticket criado", timestamp: "23 Dez, 14:30", user: "Maria Santos" },
    { id: "2", type: "assigned" as const, title: "Atribuído ao técnico", description: "João Silva - HidroTech", timestamp: "23 Dez, 15:00", user: "Sistema" },
    { id: "3", type: "started" as const, title: "Atendimento iniciado", timestamp: "24 Dez, 09:00", user: "João Silva" },
    { id: "4", type: "photo_added" as const, title: "Fotos adicionadas", description: "3 fotos do problema", timestamp: "24 Dez, 09:15", user: "João Silva" },
  ] as TimelineEvent[],
  photos: [
    { id: "1", uri: "https://via.placeholder.com/200", timestamp: "24 Dez, 09:15", category: "before" as const },
  ] as Photo[],
};

const PRIORITY_CONFIG = {
  low: { label: "Baixa", color: "success", bgColor: "bg-success/10" },
  medium: { label: "Média", color: "warning", bgColor: "bg-warning/10" },
  high: { label: "Alta", color: "error", bgColor: "bg-error/10" },
};

const STATUS_CONFIG = {
  pending: { label: "Pendente", color: "warning" },
  in_progress: { label: "Em Andamento", color: "accent" },
  inspection: { label: "Vistoria", color: "primary" },
  completed: { label: "Concluído", color: "success" },
};

export default function TechnicianTicketDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const [ticket] = useState(DEMO_TICKET);
  const [photos, setPhotos] = useState<Photo[]>(ticket.photos);
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [completionNotes, setCompletionNotes] = useState("");
  const [selectedPhotoCategory, setSelectedPhotoCategory] = useState<"before" | "during" | "after">("during");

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

  const capturePhoto = async () => {
    handleHaptic();

    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      if (cameraPermission.status !== "granted") {
        Alert.alert("Permissão Necessária", "Precisamos de acesso à câmera.");
        return;
      }

      const locationPermission = await Location.requestForegroundPermissionsAsync();
      let location = null;
      if (locationPermission.status === "granted") {
        location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const newPhoto: Photo = {
          id: Date.now().toString(),
          uri: result.assets[0].uri,
          timestamp: new Date().toLocaleString("pt-BR"),
          category: selectedPhotoCategory,
          location: location ? {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          } : undefined,
        };

        setPhotos([...photos, newPhoto]);
        
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        
        Alert.alert("Sucesso", "Foto adicionada ao ticket.");
      }
    } catch (error) {
      console.error("Error capturing photo:", error);
      Alert.alert("Erro", "Não foi possível capturar a foto.");
    }
  };

  const handleAddNote = () => {
    handleHaptic();
    if (!noteText.trim()) {
      Alert.alert("Atenção", "Digite uma observação.");
      return;
    }
    
    Alert.alert("Sucesso", "Observação adicionada ao ticket.");
    setNoteText("");
    setShowAddNoteModal(false);
  };

  const handleCompleteTicket = () => {
    handleHaptic();
    
    const afterPhotos = photos.filter(p => p.category === "after");
    if (afterPhotos.length === 0) {
      Alert.alert("Atenção", "Adicione pelo menos uma foto 'Depois' para concluir o ticket.");
      return;
    }

    Alert.alert(
      "Ticket Concluído",
      "O ticket foi marcado como concluído e aguarda aprovação do proprietário.",
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  const handleCreateAsBuilt = () => {
    handleHaptic();
    router.push(`/technician/new-asbuilt?ticketId=${id}` as any);
  };

  const handleReportPathology = () => {
    handleHaptic();
    router.push("/technician/new-pathology" as any);
  };

  const priorityConfig = PRIORITY_CONFIG[ticket.priority];
  const statusConfig = STATUS_CONFIG[ticket.status];

  const getTimelineIcon = (type: TimelineEvent["type"]): IconSymbolName => {
    const icons: Record<TimelineEvent["type"], IconSymbolName> = {
      created: "plus.circle.fill",
      assigned: "person.fill",
      started: "play.fill",
      photo_added: "camera.fill",
      note_added: "doc.text.fill",
      completed: "checkmark.circle.fill",
      approved: "star.fill",
    };
    return icons[type];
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
          <Text className="text-xs text-muted">{ticket.category}</Text>
        </View>
        <View className={`px-3 py-1 rounded-full ${priorityConfig.bgColor}`}>
          <Text className={`text-xs font-medium text-${priorityConfig.color}`}>
            {priorityConfig.label}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Status Card */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: getColorValue(statusConfig.color) }}
              />
              <Text className="text-sm font-medium text-foreground">{statusConfig.label}</Text>
            </View>
            <Text className="text-xs text-muted">{ticket.createdAt}</Text>
          </View>
          <Text className="text-base font-semibold text-foreground mb-2">{ticket.title}</Text>
          <Text className="text-sm text-muted">{ticket.description}</Text>
        </View>

        {/* Location Info */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-3">
            <IconSymbol name="building.2.fill" size={18} color={colors.primary} />
            <Text className="text-sm font-medium text-foreground ml-2">Localização</Text>
          </View>
          <Text className="text-sm text-foreground">{ticket.property}</Text>
          <Text className="text-sm text-muted">{ticket.unit} • {ticket.location}</Text>
        </View>

        {/* Owner Info */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center mb-3">
            <IconSymbol name="person.fill" size={18} color={colors.accent} />
            <Text className="text-sm font-medium text-foreground ml-2">Proprietário</Text>
          </View>
          <Text className="text-sm text-foreground">{ticket.owner.name}</Text>
          <TouchableOpacity className="flex-row items-center mt-2">
            <IconSymbol name="phone.fill" size={14} color={colors.success} />
            <Text className="text-sm text-success ml-2">{ticket.owner.phone}</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View className="mx-4 mt-4">
          <Text className="text-sm font-medium text-foreground mb-3">Ações Rápidas</Text>
          <View className="flex-row gap-2">
            <TouchableOpacity
              className="flex-1 bg-warning py-3 rounded-xl items-center flex-row justify-center"
              activeOpacity={0.8}
              onPress={capturePhoto}
            >
              <IconSymbol name="camera.fill" size={18} color="#FFFFFF" />
              <Text className="text-sm font-medium text-white ml-2">Foto</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-surface py-3 rounded-xl items-center flex-row justify-center border border-border"
              activeOpacity={0.8}
              onPress={() => setShowAddNoteModal(true)}
            >
              <IconSymbol name="doc.text.fill" size={18} color={colors.primary} />
              <Text className="text-sm font-medium text-foreground ml-2">Nota</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-surface py-3 rounded-xl items-center flex-row justify-center border border-border"
              activeOpacity={0.8}
              onPress={handleCreateAsBuilt}
            >
              <IconSymbol name="doc.badge.plus" size={18} color={colors.accent} />
              <Text className="text-sm font-medium text-foreground ml-2">As-Built</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Photo Category Selection */}
        <View className="mx-4 mt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Categoria da Próxima Foto</Text>
          <View className="flex-row gap-2">
            {(["before", "during", "after"] as const).map((cat) => (
              <TouchableOpacity
                key={cat}
                className={`flex-1 py-2 rounded-lg border ${
                  selectedPhotoCategory === cat
                    ? "bg-warning/10 border-warning"
                    : "bg-surface border-border"
                }`}
                activeOpacity={0.7}
                onPress={() => {
                  handleHaptic();
                  setSelectedPhotoCategory(cat);
                }}
              >
                <Text
                  className={`text-xs text-center font-medium ${
                    selectedPhotoCategory === cat ? "text-warning" : "text-muted"
                  }`}
                >
                  {cat === "before" ? "Antes" : cat === "during" ? "Durante" : "Depois"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Photos */}
        {photos.length > 0 && (
          <View className="mt-4">
            <Text className="text-sm font-medium text-foreground mb-3 px-4">
              Fotos ({photos.length})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
              <View className="flex-row gap-3">
                {photos.map((photo) => (
                  <View key={photo.id} className="relative">
                    <Image
                      source={{ uri: photo.uri }}
                      className="w-28 h-28 rounded-xl"
                      resizeMode="cover"
                    />
                    <View className={`absolute top-1 left-1 px-2 py-0.5 rounded ${
                      photo.category === "before" ? "bg-warning" :
                      photo.category === "during" ? "bg-accent" : "bg-success"
                    }`}>
                      <Text className="text-[10px] text-white font-medium">
                        {photo.category === "before" ? "Antes" : photo.category === "during" ? "Durante" : "Depois"}
                      </Text>
                    </View>
                    {photo.location && (
                      <View className="absolute bottom-1 left-1 bg-black/60 rounded px-1">
                        <IconSymbol name="location.fill" size={10} color="#FFFFFF" />
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Timeline */}
        <View className="mx-4 mt-6">
          <Text className="text-sm font-medium text-foreground mb-3">Histórico</Text>
          <View className="bg-surface rounded-xl border border-border p-4">
            {ticket.timeline.map((event, index) => (
              <View key={event.id} className="flex-row">
                <View className="items-center mr-3">
                  <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center">
                    <IconSymbol name={getTimelineIcon(event.type)} size={14} color={colors.primary} />
                  </View>
                  {index < ticket.timeline.length - 1 && (
                    <View className="w-0.5 flex-1 bg-border my-1" />
                  )}
                </View>
                <View className={`flex-1 ${index < ticket.timeline.length - 1 ? "pb-4" : ""}`}>
                  <Text className="text-sm font-medium text-foreground">{event.title}</Text>
                  {event.description && (
                    <Text className="text-xs text-muted mt-0.5">{event.description}</Text>
                  )}
                  <Text className="text-xs text-muted mt-1">{event.timestamp} • {event.user}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Report Pathology */}
        <TouchableOpacity
          className="mx-4 mt-4 bg-error/10 rounded-xl p-4 border border-error/20 flex-row items-center"
          activeOpacity={0.8}
          onPress={handleReportPathology}
        >
          <IconSymbol name="exclamationmark.triangle.fill" size={20} color={colors.error} />
          <View className="flex-1 ml-3">
            <Text className="text-sm font-medium text-error">Reportar Patologia</Text>
            <Text className="text-xs text-muted">Identificou um vício construtivo?</Text>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.error} />
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Actions */}
      <View className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-background border-t border-border">
        <TouchableOpacity
          className="bg-success py-4 rounded-xl items-center"
          activeOpacity={0.8}
          onPress={() => setShowCompleteModal(true)}
        >
          <Text className="text-base font-semibold text-white">Concluir Atendimento</Text>
        </TouchableOpacity>
      </View>

      {/* Add Note Modal */}
      <Modal
        visible={showAddNoteModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddNoteModal(false)}
      >
        <View className="flex-1 bg-background">
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
            <TouchableOpacity onPress={() => setShowAddNoteModal(false)}>
              <Text className="text-base text-muted">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-foreground">Adicionar Nota</Text>
            <TouchableOpacity onPress={handleAddNote}>
              <Text className="text-base text-primary font-medium">Salvar</Text>
            </TouchableOpacity>
          </View>
          <View className="p-4">
            <TextInput
              className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[150px]"
              placeholder="Digite sua observação..."
              placeholderTextColor={colors.muted}
              value={noteText}
              onChangeText={setNoteText}
              multiline
              textAlignVertical="top"
              autoFocus
            />
          </View>
        </View>
      </Modal>

      {/* Complete Modal */}
      <Modal
        visible={showCompleteModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCompleteModal(false)}
      >
        <View className="flex-1 bg-background">
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
            <TouchableOpacity onPress={() => setShowCompleteModal(false)}>
              <Text className="text-base text-muted">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-foreground">Concluir Ticket</Text>
            <View style={{ width: 60 }} />
          </View>
          <ScrollView className="flex-1 p-4">
            <Text className="text-sm font-medium text-foreground mb-2">Resumo do Atendimento</Text>
            <TextInput
              className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[150px]"
              placeholder="Descreva o serviço realizado, peças trocadas, etc..."
              placeholderTextColor={colors.muted}
              value={completionNotes}
              onChangeText={setCompletionNotes}
              multiline
              textAlignVertical="top"
            />

            <View className="mt-4 bg-warning/10 rounded-xl p-4">
              <View className="flex-row items-start">
                <IconSymbol name="info.circle.fill" size={18} color={colors.warning} />
                <Text className="text-sm text-muted ml-2 flex-1">
                  Certifique-se de ter adicionado fotos "Depois" mostrando o serviço concluído.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              className="mt-6 bg-success py-4 rounded-xl items-center"
              activeOpacity={0.8}
              onPress={handleCompleteTicket}
            >
              <Text className="text-base font-semibold text-white">Confirmar Conclusão</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
