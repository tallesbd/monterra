import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, Alert, Image, Switch } from "react-native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

// Tipos
type PathologyCategory = "structural" | "hydraulic" | "electrical" | "finishes" | "waterproofing" | "other";
type PathologySeverity = "low" | "moderate" | "severe" | "critical";

interface EvidencePhoto {
  id: string;
  uri: string;
  timestamp: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  description?: string;
}

const CATEGORY_CONFIG: Record<PathologyCategory, { label: string; icon: IconSymbolName }> = {
  structural: { label: "Estrutural", icon: "building.2.fill" },
  hydraulic: { label: "Hidráulica", icon: "drop.fill" },
  electrical: { label: "Elétrica", icon: "bolt.fill" },
  finishes: { label: "Acabamentos", icon: "paintbrush.fill" },
  waterproofing: { label: "Impermeabilização", icon: "umbrella.fill" },
  other: { label: "Outros", icon: "ellipsis.circle.fill" },
};

const SEVERITY_CONFIG: Record<PathologySeverity, { label: string; color: string; description: string }> = {
  low: { label: "Leve", color: "success", description: "Defeito estético ou funcional menor" },
  moderate: { label: "Moderada", color: "warning", description: "Requer reparo em médio prazo" },
  severe: { label: "Grave", color: "error", description: "Requer reparo urgente" },
  critical: { label: "Crítica", color: "error", description: "Risco à segurança ou estrutura" },
};

// Propriedades de demonstração
const DEMO_PROPERTIES = [
  { id: "1", name: "Edifício Grand Palais", units: ["Apt 1502", "Apt 1503", "Cobertura 2401"] },
  { id: "2", name: "Residencial Mont Blanc", units: ["Apt 801", "Apt 802"] },
  { id: "3", name: "Torre Lumière", units: ["Apt 2201", "Apt 2202"] },
];

export default function NewPathologyScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ category?: string }>();
  
  const [category, setCategory] = useState<PathologyCategory>((params.category as PathologyCategory) || "structural");
  const [severity, setSeverity] = useState<PathologySeverity>("moderate");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [selectedProperty, setSelectedProperty] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");
  const [photos, setPhotos] = useState<EvidencePhoto[]>([]);
  const [isWarranty, setIsWarranty] = useState(false);
  const [technicalAnalysis, setTechnicalAnalysis] = useState("");
  const [recommendedAction, setRecommendedAction] = useState("");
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
        Alert.alert("Permissão Necessária", "Precisamos de acesso à câmera para documentar a patologia.");
        return;
      }

      const locationPermission = await Location.requestForegroundPermissionsAsync();
      let gpsLocation = null;
      if (locationPermission.status === "granted") {
        gpsLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        allowsEditing: false,
        quality: 0.9, // Alta qualidade para evidências
      });

      if (!result.canceled && result.assets[0]) {
        const newPhoto: EvidencePhoto = {
          id: Date.now().toString(),
          uri: result.assets[0].uri,
          timestamp: new Date().toISOString(),
          location: gpsLocation ? {
            latitude: gpsLocation.coords.latitude,
            longitude: gpsLocation.coords.longitude,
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
      quality: 0.9,
    });

    if (!result.canceled) {
      const newPhotos: EvidencePhoto[] = result.assets.map((asset: ImagePicker.ImagePickerAsset, index: number) => ({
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
      Alert.alert("Atenção", "Informe o título da patologia.");
      return;
    }

    if (!selectedProperty || !selectedUnit) {
      Alert.alert("Atenção", "Selecione o empreendimento e a unidade.");
      return;
    }

    if (!location.trim()) {
      Alert.alert("Atenção", "Informe a localização específica da patologia.");
      return;
    }

    if (photos.length < 2) {
      Alert.alert("Atenção", "Adicione pelo menos 2 fotos de evidência da patologia.");
      return;
    }

    // Simular envio
    Alert.alert(
      "Patologia Registrada",
      `A patologia foi documentada com ${photos.length} fotos de evidência. ` +
      `${photos.filter(p => p.location).length} fotos possuem geolocalização. ` +
      "O registro foi adicionado ao dossiê jurídico.",
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  const selectedPropertyData = DEMO_PROPERTIES.find(p => p.id === selectedProperty);
  const categoryConfig = CATEGORY_CONFIG[category];
  const severityConfig = SEVERITY_CONFIG[severity];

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
          <Text className="text-lg font-semibold text-foreground">Nova Patologia</Text>
          <Text className="text-xs text-error">Documentação obrigatória com fotos</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Warning Banner */}
        <View className="mx-4 mt-4 bg-error/10 rounded-xl p-4 border border-error/20">
          <View className="flex-row items-start">
            <IconSymbol name="exclamationmark.triangle.fill" size={20} color={colors.error} />
            <View className="flex-1 ml-3">
              <Text className="text-sm font-medium text-error">Documentação para Dossiê Jurídico</Text>
              <Text className="text-xs text-muted mt-1">
                As fotos capturadas incluirão timestamp e geolocalização para garantir 
                a autenticidade das evidências em caso de ação judicial.
              </Text>
            </View>
          </View>
        </View>

        {/* Category Selection */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-3">Categoria da Patologia</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <TouchableOpacity
                  key={key}
                  className={`flex-row items-center px-4 py-2 rounded-full border ${
                    category === key
                      ? "bg-error/10 border-error"
                      : "bg-surface border-border"
                  }`}
                  activeOpacity={0.7}
                  onPress={() => {
                    handleHaptic();
                    setCategory(key as PathologyCategory);
                  }}
                >
                  <IconSymbol
                    name={config.icon}
                    size={14}
                    color={category === key ? colors.error : colors.muted}
                  />
                  <Text
                    className={`text-sm font-medium ml-2 ${
                      category === key ? "text-error" : "text-foreground"
                    }`}
                  >
                    {config.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Severity Selection */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-3">Gravidade</Text>
          <View className="flex-row flex-wrap gap-2">
            {Object.entries(SEVERITY_CONFIG).map(([key, config]) => (
              <TouchableOpacity
                key={key}
                className={`flex-1 min-w-[45%] p-3 rounded-xl border ${
                  severity === key
                    ? `bg-${config.color}/10 border-${config.color}`
                    : "bg-surface border-border"
                }`}
                activeOpacity={0.7}
                onPress={() => {
                  handleHaptic();
                  setSeverity(key as PathologySeverity);
                }}
              >
                <Text
                  className={`text-sm font-medium ${
                    severity === key ? `text-${config.color}` : "text-foreground"
                  }`}
                >
                  {config.label}
                </Text>
                <Text className="text-xs text-muted mt-1">{config.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Title */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Título da Patologia *</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground"
            placeholder="Ex: Fissura em viga de concreto"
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

        {/* Specific Location */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Localização Específica *</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground"
            placeholder="Ex: Varanda - Viga V12 / Banheiro Social - Teto"
            placeholderTextColor={colors.muted}
            value={location}
            onChangeText={setLocation}
          />
        </View>

        {/* Description */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Descrição Detalhada</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[100px]"
            placeholder="Descreva a patologia identificada, dimensões, características..."
            placeholderTextColor={colors.muted}
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Warranty Toggle */}
        <View className="mx-4 mt-4 bg-surface rounded-xl p-4 border border-border">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 mr-4">
              <Text className="text-sm font-medium text-foreground">Possível Vício Construtivo</Text>
              <Text className="text-xs text-muted mt-1">
                Marque se a patologia pode estar coberta pela garantia do empreendimento
              </Text>
            </View>
            <Switch
              value={isWarranty}
              onValueChange={(value) => {
                handleHaptic();
                setIsWarranty(value);
              }}
              trackColor={{ false: colors.border, true: colors.success }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Photos Section */}
        <View className="px-4 pt-6">
          <View className="flex-row items-center justify-between mb-3">
            <View>
              <Text className="text-sm font-medium text-foreground">Fotos de Evidência *</Text>
              <Text className="text-xs text-error">Mínimo 2 fotos obrigatórias</Text>
            </View>
            <Text className="text-xs text-muted">{photos.length} foto(s)</Text>
          </View>

          {/* Capture Buttons */}
          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              className="flex-1 bg-error py-3 rounded-xl items-center flex-row justify-center"
              activeOpacity={0.8}
              onPress={capturePhoto}
              disabled={isCapturing}
            >
              <IconSymbol name="camera.fill" size={18} color="#FFFFFF" />
              <Text className="text-sm font-semibold text-white ml-2">
                {isCapturing ? "Capturando..." : "Tirar Foto"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-surface py-3 rounded-xl items-center flex-row justify-center border border-border"
              activeOpacity={0.8}
              onPress={pickFromGallery}
            >
              <IconSymbol name="photo.fill" size={18} color={colors.error} />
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
                      <View className="absolute bottom-1 left-1 bg-success rounded px-1 flex-row items-center">
                        <IconSymbol name="location.fill" size={10} color="#FFFFFF" />
                        <Text className="text-[8px] text-white ml-0.5">GPS</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </View>

        {/* Technical Analysis */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Análise Técnica</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[80px]"
            placeholder="Possíveis causas, análise preliminar..."
            placeholderTextColor={colors.muted}
            value={technicalAnalysis}
            onChangeText={setTechnicalAnalysis}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Recommended Action */}
        <View className="px-4 pt-4">
          <Text className="text-sm font-medium text-foreground mb-2">Ação Recomendada</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-base text-foreground min-h-[80px]"
            placeholder="Sugestão de reparo, urgência, próximos passos..."
            placeholderTextColor={colors.muted}
            value={recommendedAction}
            onChangeText={setRecommendedAction}
            multiline
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-background border-t border-border">
        <TouchableOpacity
          className={`py-4 rounded-xl items-center ${
            photos.length >= 2 ? "bg-error" : "bg-muted"
          }`}
          activeOpacity={0.8}
          onPress={handleSubmit}
          disabled={photos.length < 2}
        >
          <Text className="text-base font-semibold text-white">
            Registrar Patologia ({photos.length}/2 fotos)
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
