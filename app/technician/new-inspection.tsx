import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, Alert, Image } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
interface PhotoEvidence {
  id: string;
  uri: string;
  timestamp: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  category: "before" | "during" | "after";
  notes?: string;
}

const PHOTO_CATEGORIES = [
  { id: "before", label: "Antes", icon: "clock.fill" as IconSymbolName, color: "warning" },
  { id: "during", label: "Durante", icon: "wrench.and.screwdriver.fill" as IconSymbolName, color: "accent" },
  { id: "after", label: "Depois", icon: "checkmark.circle.fill" as IconSymbolName, color: "success" },
];

export default function NewInspectionScreen() {
  const colors = useColors();
  const [ticketId, setTicketId] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<PhotoEvidence[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<"before" | "during" | "after">("before");
  const [isCapturing, setIsCapturing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);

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

  const requestPermissions = async () => {
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    const locationPermission = await Location.requestForegroundPermissionsAsync();
    
    if (cameraPermission.status !== "granted") {
      Alert.alert("Permissão Necessária", "Precisamos de acesso à câmera para capturar fotos.");
      return false;
    }
    
    if (locationPermission.status !== "granted") {
      Alert.alert("Aviso", "Sem acesso à localização, as fotos não terão geolocalização.");
    }
    
    return true;
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setCurrentLocation(location);
      return location;
    } catch (error) {
      console.error("Error getting location:", error);
      return null;
    }
  };

  const capturePhoto = async () => {
    handleHaptic();
    setIsCapturing(true);

    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      setIsCapturing(false);
      return;
    }

    // Get location before capturing
    const location = await getCurrentLocation();

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        allowsEditing: false,
        quality: 0.8,
        exif: true,
      });

      if (!result.canceled && result.assets[0]) {
        const newPhoto: PhotoEvidence = {
          id: Date.now().toString(),
          uri: result.assets[0].uri,
          timestamp: new Date().toISOString(),
          location: location ? {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          } : undefined,
          category: selectedCategory,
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
      const newPhotos: PhotoEvidence[] = result.assets.map((asset, index) => ({
        id: `${Date.now()}-${index}`,
        uri: asset.uri,
        timestamp: new Date().toISOString(),
        category: selectedCategory,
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

    if (photos.length === 0) {
      Alert.alert("Atenção", "Adicione pelo menos uma foto de evidência.");
      return;
    }

    if (!description.trim()) {
      Alert.alert("Atenção", "Descreva a vistoria realizada.");
      return;
    }

    // Simular envio
    Alert.alert(
      "Sucesso",
      "Vistoria registrada com sucesso! As fotos foram salvas com geolocalização e timestamp.",
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  const photosByCategory = PHOTO_CATEGORIES.map(cat => ({
    ...cat,
    photos: photos.filter(p => p.category === cat.id),
  }));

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
          <Text className="text-lg font-semibold text-foreground">Nova Vistoria</Text>
          <Text className="text-xs text-muted">Registrar evidências com fotos</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Ticket ID (Optional) */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Ticket Vinculado (opcional)</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground"
            placeholder="Ex: #128"
            placeholderTextColor={colors.muted}
            value={ticketId}
            onChangeText={setTicketId}
            keyboardType="number-pad"
          />
        </View>

        {/* Description */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Descrição da Vistoria *</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[100px]"
            placeholder="Descreva o que foi verificado..."
            placeholderTextColor={colors.muted}
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Photo Category Selection */}
        <View className="px-4 pt-6">
          <Text className="text-sm font-medium text-foreground mb-3">Categoria da Foto</Text>
          <View className="flex-row gap-2">
            {PHOTO_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                className={`flex-1 flex-row items-center justify-center py-3 rounded-xl border ${
                  selectedCategory === cat.id
                    ? `bg-${cat.color}/10 border-${cat.color}`
                    : "bg-surface border-border"
                }`}
                activeOpacity={0.7}
                onPress={() => {
                  handleHaptic();
                  setSelectedCategory(cat.id as "before" | "during" | "after");
                }}
              >
                <IconSymbol
                  name={cat.icon}
                  size={16}
                  color={selectedCategory === cat.id ? getColorValue(cat.color) : colors.muted}
                />
                <Text
                  className={`text-sm font-medium ml-2 ${
                    selectedCategory === cat.id ? `text-${cat.color}` : "text-muted"
                  }`}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Capture Buttons */}
        <View className="px-4 pt-4">
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-warning py-4 rounded-xl items-center flex-row justify-center"
              activeOpacity={0.8}
              onPress={capturePhoto}
              disabled={isCapturing}
            >
              <IconSymbol name="camera.fill" size={20} color="#FFFFFF" />
              <Text className="text-base font-semibold text-white ml-2">
                {isCapturing ? "Capturando..." : "Tirar Foto"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-surface py-4 px-6 rounded-xl items-center border border-border"
              activeOpacity={0.8}
              onPress={pickFromGallery}
            >
              <IconSymbol name="photo.fill" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Location Info */}
        {currentLocation && (
          <View className="mx-4 mt-4 bg-success/10 rounded-xl p-3 flex-row items-center">
            <IconSymbol name="location.fill" size={16} color={colors.success} />
            <Text className="text-sm text-success ml-2">
              GPS ativo: {currentLocation.coords.latitude.toFixed(6)}, {currentLocation.coords.longitude.toFixed(6)}
            </Text>
          </View>
        )}

        {/* Photos by Category */}
        {photosByCategory.map((category) => (
          category.photos.length > 0 && (
            <View key={category.id} className="px-4 pt-6">
              <View className="flex-row items-center mb-3">
                <IconSymbol name={category.icon} size={16} color={getColorValue(category.color)} />
                <Text className="text-sm font-medium text-foreground ml-2">
                  {category.label} ({category.photos.length})
                </Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-3">
                  {category.photos.map((photo) => (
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
            </View>
          )
        ))}

        {/* Info */}
        <View className="mx-4 mt-6 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-start">
            <IconSymbol name="info.circle.fill" size={18} color={colors.accent} />
            <Text className="text-sm text-muted ml-2 flex-1">
              As fotos capturadas incluirão automaticamente timestamp e geolocalização (GPS) 
              para garantir a autenticidade das evidências no dossiê jurídico.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-background border-t border-border">
        <TouchableOpacity
          className="bg-warning py-4 rounded-xl items-center"
          activeOpacity={0.8}
          onPress={handleSubmit}
        >
          <Text className="text-base font-semibold text-white">
            Registrar Vistoria ({photos.length} fotos)
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
