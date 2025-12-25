import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, Alert, Image } from "react-native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type AsBuiltCategory = "hydraulic" | "electrical" | "hvac" | "finishes" | "structure";

interface PhotoRecord {
  id: string;
  uri: string;
  timestamp: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  description?: string;
}

interface Document {
  id: string;
  name: string;
  type: string;
  uri: string;
}

const CATEGORY_CONFIG: Record<AsBuiltCategory, { label: string; icon: IconSymbolName; color: string }> = {
  hydraulic: { label: "Hidráulica", icon: "drop.fill", color: "accent" },
  electrical: { label: "Elétrica", icon: "bolt.fill", color: "warning" },
  hvac: { label: "Climatização", icon: "thermometer", color: "primary" },
  finishes: { label: "Acabamentos", icon: "paintbrush.fill", color: "success" },
  structure: { label: "Estrutura", icon: "building.2.fill", color: "muted" },
};

// Propriedades de demonstração
const DEMO_PROPERTIES = [
  { id: "1", name: "Edifício Grand Palais", units: ["Apt 1502", "Apt 1503", "Cobertura 2401"] },
  { id: "2", name: "Residencial Mont Blanc", units: ["Apt 801", "Apt 802"] },
  { id: "3", name: "Torre Lumière", units: ["Apt 2201", "Apt 2202"] },
];

export default function NewAsBuiltScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ category?: string; ticketId?: string }>();
  
  const [category, setCategory] = useState<AsBuiltCategory>((params.category as AsBuiltCategory) || "hydraulic");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProperty, setSelectedProperty] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [linkedTicket, setLinkedTicket] = useState(params.ticketId || "");
  const [technicalNotes, setTechnicalNotes] = useState("");
  const [isCapturing, setIsCapturing] = useState(false);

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
    setIsCapturing(true);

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
        const newPhoto: PhotoRecord = {
          id: Date.now().toString(),
          uri: result.assets[0].uri,
          timestamp: new Date().toISOString(),
          location: location ? {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          } : undefined,
        };

        setPhotos([...photos, newPhoto]);
        
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    } catch (error) {
      console.error("Error capturing photo:", error);
      Alert.alert("Erro", "Não foi possível capturar a foto.");
    } finally {
      setIsCapturing(false);
    }
  };

  const pickFromGallery = async () => {
    handleHaptic();

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhotos: PhotoRecord[] = result.assets.map((asset: ImagePicker.ImagePickerAsset, index: number) => ({
        id: `${Date.now()}-${index}`,
        uri: asset.uri,
        timestamp: new Date().toISOString(),
      }));

      setPhotos([...photos, ...newPhotos]);
    }
  };

  const removePhoto = (id: string) => {
    handleHaptic();
    setPhotos(photos.filter(p => p.id !== id));
  };

  const handleSubmit = () => {
    handleHaptic();

    if (!title.trim()) {
      Alert.alert("Atenção", "Informe o título do registro As-Built.");
      return;
    }

    if (!selectedProperty || !selectedUnit) {
      Alert.alert("Atenção", "Selecione o empreendimento e a unidade.");
      return;
    }

    if (photos.length === 0) {
      Alert.alert("Atenção", "Adicione pelo menos uma foto do serviço realizado.");
      return;
    }

    // Simular envio
    Alert.alert(
      "Sucesso",
      "Registro As-Built criado com sucesso! O registro foi salvo e está aguardando revisão.",
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  const handleSaveDraft = () => {
    handleHaptic();
    Alert.alert("Rascunho Salvo", "O registro foi salvo como rascunho.");
  };

  const selectedPropertyData = DEMO_PROPERTIES.find(p => p.id === selectedProperty);
  const categoryConfig = CATEGORY_CONFIG[category];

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
          <Text className="text-lg font-semibold text-foreground">Novo Registro As-Built</Text>
          <View className="flex-row items-center mt-0.5">
            <IconSymbol name={categoryConfig.icon} size={12} color={getColorValue(categoryConfig.color)} />
            <Text className="text-xs text-muted ml-1">{categoryConfig.label}</Text>
          </View>
        </View>
        <TouchableOpacity
          className="px-3 py-2 rounded-lg bg-surface border border-border"
          onPress={handleSaveDraft}
        >
          <Text className="text-sm text-muted">Rascunho</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Category Selection */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-3">Categoria</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <TouchableOpacity
                  key={key}
                  className={`flex-row items-center px-4 py-2 rounded-full border ${
                    category === key
                      ? "bg-primary/10 border-primary"
                      : "bg-surface border-border"
                  }`}
                  activeOpacity={0.7}
                  onPress={() => {
                    handleHaptic();
                    setCategory(key as AsBuiltCategory);
                  }}
                >
                  <IconSymbol
                    name={config.icon}
                    size={14}
                    color={category === key ? colors.primary : getColorValue(config.color)}
                  />
                  <Text
                    className={`text-sm font-medium ml-2 ${
                      category === key ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {config.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Title */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Título do Registro *</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground"
            placeholder="Ex: Instalação de ponto de água - Cozinha"
            placeholderTextColor={colors.muted}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Property Selection */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Empreendimento *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {DEMO_PROPERTIES.map((property) => (
                <TouchableOpacity
                  key={property.id}
                  className={`px-4 py-3 rounded-xl border ${
                    selectedProperty === property.id
                      ? "bg-primary/10 border-primary"
                      : "bg-surface border-border"
                  }`}
                  activeOpacity={0.7}
                  onPress={() => {
                    handleHaptic();
                    setSelectedProperty(property.id);
                    setSelectedUnit("");
                  }}
                >
                  <Text
                    className={`text-sm font-medium ${
                      selectedProperty === property.id ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {property.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Unit Selection */}
        {selectedPropertyData && (
          <View className="px-4 pt-4">
            <Text className="text-sm font-medium text-foreground mb-2">Unidade *</Text>
            <View className="flex-row flex-wrap gap-2">
              {selectedPropertyData.units.map((unit) => (
                <TouchableOpacity
                  key={unit}
                  className={`px-4 py-2 rounded-lg border ${
                    selectedUnit === unit
                      ? "bg-primary/10 border-primary"
                      : "bg-surface border-border"
                  }`}
                  activeOpacity={0.7}
                  onPress={() => {
                    handleHaptic();
                    setSelectedUnit(unit);
                  }}
                >
                  <Text
                    className={`text-sm ${
                      selectedUnit === unit ? "text-primary font-medium" : "text-foreground"
                    }`}
                  >
                    {unit}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Linked Ticket */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Ticket Vinculado (opcional)</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground"
            placeholder="Ex: #128"
            placeholderTextColor={colors.muted}
            value={linkedTicket}
            onChangeText={setLinkedTicket}
            keyboardType="number-pad"
          />
        </View>

        {/* Description */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Descrição do Serviço</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[100px]"
            placeholder="Descreva o serviço realizado e as alterações feitas..."
            placeholderTextColor={colors.muted}
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Photos Section */}
        <View className="px-4 pt-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-medium text-foreground">Fotos do Serviço *</Text>
            <Text className="text-xs text-muted">{photos.length} foto(s)</Text>
          </View>

          {/* Capture Buttons */}
          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              className="flex-1 bg-primary py-3 rounded-xl items-center flex-row justify-center"
              activeOpacity={0.8}
              onPress={capturePhoto}
              disabled={isCapturing}
            >
              <IconSymbol name="camera.fill" size={18} color="#FFFFFF" />
              <Text className="text-sm font-semibold text-white ml-2">
                {isCapturing ? "Capturando..." : "Câmera"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-surface py-3 rounded-xl items-center flex-row justify-center border border-border"
              activeOpacity={0.8}
              onPress={pickFromGallery}
            >
              <IconSymbol name="photo.fill" size={18} color={colors.primary} />
              <Text className="text-sm font-medium text-foreground ml-2">Galeria</Text>
            </TouchableOpacity>
          </View>

          {/* Photos Grid */}
          {photos.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-3">
                {photos.map((photo) => (
                  <View key={photo.id} className="relative">
                    <Image
                      source={{ uri: photo.uri }}
                      className="w-24 h-24 rounded-xl"
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-error items-center justify-center"
                      onPress={() => removePhoto(photo.id)}
                    >
                      <IconSymbol name="xmark" size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                    {photo.location && (
                      <View className="absolute bottom-1 left-1 bg-black/60 rounded px-1">
                        <IconSymbol name="location.fill" size={10} color="#FFFFFF" />
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </View>

        {/* Technical Notes */}
        <View className="px-4 pt-6">
          <Text className="text-sm font-medium text-foreground mb-2">Notas Técnicas</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[80px]"
            placeholder="Observações técnicas, materiais utilizados, especificações..."
            placeholderTextColor={colors.muted}
            value={technicalNotes}
            onChangeText={setTechnicalNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Info */}
        <View className="mx-4 mt-6 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-start">
            <IconSymbol name="info.circle.fill" size={18} color={colors.accent} />
            <Text className="text-sm text-muted ml-2 flex-1">
              O registro As-Built será vinculado ao manual do proprietário e ficará disponível 
              para consulta. Inclua fotos detalhadas das alterações realizadas.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-background border-t border-border">
        <TouchableOpacity
          className="bg-primary py-4 rounded-xl items-center"
          activeOpacity={0.8}
          onPress={handleSubmit}
        >
          <Text className="text-base font-semibold text-white">
            Criar Registro As-Built
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
