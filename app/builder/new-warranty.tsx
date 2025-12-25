import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

const CATEGORIES = [
  { id: "climatizacao", name: "Climatização", icon: "snowflake" },
  { id: "revestimentos", name: "Revestimentos", icon: "square.fill" },
  { id: "equipamentos", name: "Equipamentos", icon: "gearshape.fill" },
  { id: "hidraulica", name: "Hidráulica", icon: "drop.fill" },
  { id: "eletrica", name: "Elétrica", icon: "bolt.fill" },
  { id: "esquadrias", name: "Esquadrias", icon: "rectangle.portrait.fill" },
  { id: "automacao", name: "Automação", icon: "house.fill" },
  { id: "outros", name: "Outros", icon: "ellipsis.circle.fill" },
];

const WARRANTY_PERIODS = [
  { years: 1, label: "1 ano" },
  { years: 2, label: "2 anos" },
  { years: 3, label: "3 anos" },
  { years: 5, label: "5 anos" },
  { years: 10, label: "10 anos" },
  { years: 15, label: "15 anos" },
  { years: 20, label: "20 anos" },
];

interface PhotoEvidence {
  id: string;
  uri: string;
  type: "product" | "installation" | "serial" | "invoice" | "other";
  description: string;
}

export default function NewWarrantyScreen() {
  const router = useRouter();
  const colors = useColors();

  // Form state
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [itemName, setItemName] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [supplier, setSupplier] = useState("");
  const [unit, setUnit] = useState("");
  const [warrantyYears, setWarrantyYears] = useState<number | null>(null);
  const [purchaseDate, setPurchaseDate] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<PhotoEvidence[]>([]);

  const handleHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const pickImage = async (type: PhotoEvidence["type"]) => {
    handleHaptic();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhotos: PhotoEvidence[] = result.assets.map((asset, index) => ({
        id: `photo-${Date.now()}-${index}`,
        uri: asset.uri,
        type,
        description: "",
      }));
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const takePhoto = async (type: PhotoEvidence["type"]) => {
    handleHaptic();
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Precisamos de acesso à câmera.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhoto: PhotoEvidence = {
        id: `photo-${Date.now()}`,
        uri: result.assets[0].uri,
        type,
        description: "",
      };
      setPhotos([...photos, newPhoto]);
    }
  };

  const removePhoto = (photoId: string) => {
    handleHaptic();
    setPhotos(photos.filter((p) => p.id !== photoId));
  };

  const getPhotoTypeLabel = (type: PhotoEvidence["type"]) => {
    switch (type) {
      case "product":
        return "Produto";
      case "installation":
        return "Instalação";
      case "serial":
        return "Número de Série";
      case "invoice":
        return "Nota Fiscal";
      case "other":
        return "Outro";
    }
  };

  const getPhotosByType = (type: PhotoEvidence["type"]) => {
    return photos.filter((p) => p.type === type);
  };

  const handleSubmit = () => {
    handleHaptic();

    // Validation
    if (!selectedCategory) {
      Alert.alert("Campo obrigatório", "Selecione uma categoria.");
      return;
    }
    if (!itemName || !brand || !model) {
      Alert.alert("Campos obrigatórios", "Preencha o nome do item, marca e modelo.");
      return;
    }
    if (!warrantyYears) {
      Alert.alert("Campo obrigatório", "Selecione o período de garantia.");
      return;
    }
    if (!invoiceNumber) {
      Alert.alert("Campo obrigatório", "Informe o número da nota fiscal.");
      return;
    }
    if (photos.length < 2) {
      Alert.alert(
        "Fotos obrigatórias",
        "Adicione pelo menos 2 fotos de evidência (produto e instalação)."
      );
      return;
    }

    // Calculate expiry date
    const purchase = purchaseDate ? new Date(purchaseDate.split("/").reverse().join("-")) : new Date();
    const expiry = new Date(purchase);
    expiry.setFullYear(expiry.getFullYear() + warrantyYears);

    Alert.alert(
      "Garantia Registrada",
      `A garantia do item "${itemName}" foi registrada com sucesso.\n\nVencimento: ${expiry.toLocaleDateString("pt-BR")}\nFotos: ${photos.length}`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              handleHaptic();
              router.back();
            }}
            style={styles.backButton}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerContent}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Nova Garantia
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Registre um item com garantia do fabricante
            </Text>
          </View>
        </View>

        {/* Category Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Categoria *
          </Text>
          <View style={styles.categoriesGrid}>
            {CATEGORIES.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => {
                  handleHaptic();
                  setSelectedCategory(category.id);
                }}
                style={[
                  styles.categoryCard,
                  {
                    backgroundColor:
                      selectedCategory === category.id
                        ? colors.primary
                        : colors.surface,
                  },
                ]}
              >
                <IconSymbol
                  name={category.icon as any}
                  size={22}
                  color={selectedCategory === category.id ? "#FFFFFF" : colors.primary}
                />
                <Text
                  style={[
                    styles.categoryName,
                    {
                      color:
                        selectedCategory === category.id
                          ? "#FFFFFF"
                          : colors.foreground,
                    },
                  ]}
                >
                  {category.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Product Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Informações do Produto
          </Text>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Nome do Item *
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
              value={itemName}
              onChangeText={setItemName}
              placeholder="Ex: Ar-Condicionado Split Inverter 24000 BTUs"
              placeholderTextColor={colors.muted}
            />
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Marca *
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
                value={brand}
                onChangeText={setBrand}
                placeholder="Ex: Daikin"
                placeholderTextColor={colors.muted}
              />
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Modelo *
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
                value={model}
                onChangeText={setModel}
                placeholder="Ex: FTKC24TV"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Número de Série
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
              value={serialNumber}
              onChangeText={setSerialNumber}
              placeholder="Ex: DKN2024061512345"
              placeholderTextColor={colors.muted}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Fornecedor
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
              value={supplier}
              onChangeText={setSupplier}
              placeholder="Ex: Clima Tech Ltda"
              placeholderTextColor={colors.muted}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Localização / Unidade
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
              value={unit}
              onChangeText={setUnit}
              placeholder="Ex: Unidade 1205 - Torre Norte"
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>

        {/* Warranty Period */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Período de Garantia *
          </Text>
          <View style={styles.warrantyGrid}>
            {WARRANTY_PERIODS.map((period) => (
              <Pressable
                key={period.years}
                onPress={() => {
                  handleHaptic();
                  setWarrantyYears(period.years);
                }}
                style={[
                  styles.warrantyOption,
                  {
                    backgroundColor:
                      warrantyYears === period.years
                        ? colors.primary
                        : colors.surface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.warrantyOptionText,
                    {
                      color:
                        warrantyYears === period.years
                          ? "#FFFFFF"
                          : colors.foreground,
                    },
                  ]}
                >
                  {period.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Purchase Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Informações de Compra
          </Text>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Data da Compra
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
                value={purchaseDate}
                onChangeText={setPurchaseDate}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.muted}
              />
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Nº Nota Fiscal *
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground }]}
                value={invoiceNumber}
                onChangeText={setInvoiceNumber}
                placeholder="Ex: NF-45678"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>
        </View>

        {/* Photos Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Fotos de Evidência *
          </Text>
          <Text style={[styles.sectionDescription, { color: colors.muted }]}>
            Adicione fotos do produto, instalação e nota fiscal para documentação completa
          </Text>

          {/* Photo Categories */}
          {(["product", "installation", "serial", "invoice"] as const).map((photoType) => (
            <View key={photoType} style={styles.photoCategory}>
              <View style={styles.photoCategoryHeader}>
                <Text style={[styles.photoCategoryTitle, { color: colors.foreground }]}>
                  {getPhotoTypeLabel(photoType)}
                </Text>
                <Text style={[styles.photoCategoryCount, { color: colors.muted }]}>
                  {getPhotosByType(photoType).length} foto(s)
                </Text>
              </View>
              <View style={styles.photosGrid}>
                {getPhotosByType(photoType).map((photo) => (
                  <View key={photo.id} style={styles.photoContainer}>
                    <View
                      style={[styles.photoPlaceholder, { backgroundColor: colors.surface }]}
                    >
                      <IconSymbol name="photo.fill" size={24} color={colors.muted} />
                    </View>
                    <Pressable
                      onPress={() => removePhoto(photo.id)}
                      style={[styles.removePhotoButton, { backgroundColor: colors.error }]}
                    >
                      <IconSymbol name="xmark" size={12} color="#FFFFFF" />
                    </Pressable>
                  </View>
                ))}
                <Pressable
                  onPress={() => takePhoto(photoType)}
                  style={[styles.addPhotoButton, { backgroundColor: colors.primary + "15" }]}
                >
                  <IconSymbol name="camera.fill" size={20} color={colors.primary} />
                </Pressable>
                <Pressable
                  onPress={() => pickImage(photoType)}
                  style={[styles.addPhotoButton, { backgroundColor: colors.success + "15" }]}
                >
                  <IconSymbol name="photo.fill" size={20} color={colors.success} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Observações
          </Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.surface, color: colors.foreground }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Informações adicionais sobre o produto ou instalação..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.bottomNav, { backgroundColor: colors.background }]}>
        <Pressable
          onPress={handleSubmit}
          style={({ pressed }) => [
            styles.submitButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.9 },
          ]}
        >
          <IconSymbol name="checkmark.shield.fill" size={22} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>Registrar Garantia</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryCard: {
    width: "23%",
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    gap: 6,
  },
  categoryName: {
    fontSize: 10,
    fontWeight: "500",
    textAlign: "center",
  },
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
  },
  textArea: {
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: "top",
  },
  warrantyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  warrantyOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },
  warrantyOptionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  photoCategory: {
    marginBottom: 16,
  },
  photoCategoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  photoCategoryTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  photoCategoryCount: {
    fontSize: 12,
  },
  photosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  photoContainer: {
    position: "relative",
  },
  photoPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  removePhotoButton: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  addPhotoButton: {
    width: 70,
    height: 70,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    gap: 10,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});
