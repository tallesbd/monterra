import { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { HelpIcon } from "@/components/HelpIcon";
import { useColors } from "@/hooks/use-colors";
import { COLOR_PRESETS, AVAILABLE_FONTS, DEFAULT_BRAND_COLORS } from "@/server/branding/schema";

interface BrandConfig {
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  companyName: string;
  companySlogan: string;
  fontFamily: string;
}

export default function BrandingScreen() {
  const colors = useColors();
  const [config, setConfig] = useState<BrandConfig>({
    logoUrl: null,
    primaryColor: DEFAULT_BRAND_COLORS.primary,
    secondaryColor: DEFAULT_BRAND_COLORS.secondary,
    accentColor: DEFAULT_BRAND_COLORS.accent,
    companyName: "",
    companySlogan: "",
    fontFamily: "Inter",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const updateConfig = (key: keyof BrandConfig, value: string | null) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      updateConfig("logoUrl", result.assets[0].uri);
    }
  };

  const applyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setConfig(prev => ({
      ...prev,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      accentColor: preset.accent,
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Salvar no banco via tRPC
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert("Sucesso", "Personalização salva com sucesso!");
      setHasChanges(false);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar as alterações.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Personalização de Marca
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Customize a aparência do app com a identidade visual da sua construtora
          </Text>
        </View>

        {/* Logo Section */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Logo da Empresa
            </Text>
            <HelpIcon
              title="Logo da Empresa"
              description="Faça upload da logo da sua construtora. A imagem será exibida no cabeçalho do app e nos relatórios."
              examples={[
                "Use uma imagem quadrada (1:1) para melhor resultado",
                "Formatos aceitos: PNG, JPG, WEBP",
                "Tamanho recomendado: 512x512 pixels",
              ]}
            />
          </View>

          <Pressable
            onPress={pickImage}
            style={({ pressed }) => [
              styles.logoUpload,
              { borderColor: colors.border, backgroundColor: colors.background },
              pressed && { opacity: 0.8 },
            ]}
          >
            {config.logoUrl ? (
              <Image source={{ uri: config.logoUrl }} style={styles.logoImage} />
            ) : (
              <View style={styles.logoPlaceholder}>
                <IconSymbol name="camera.fill" size={40} color={colors.muted} />
                <Text style={[styles.logoPlaceholderText, { color: colors.muted }]}>
                  Clique para adicionar logo
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Company Info Section */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Informações da Empresa
            </Text>
            <HelpIcon
              title="Informações da Empresa"
              description="Preencha os dados da sua construtora para personalizar o app."
              examples={[
                "Nome: Construtora ABC Ltda",
                "Slogan: Construindo sonhos desde 1990",
              ]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>
              Nome da Empresa
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Ex: Construtora ABC"
              placeholderTextColor={colors.muted}
              value={config.companyName}
              onChangeText={(text) => updateConfig("companyName", text)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>
              Slogan (opcional)
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Ex: Construindo sonhos desde 1990"
              placeholderTextColor={colors.muted}
              value={config.companySlogan}
              onChangeText={(text) => updateConfig("companySlogan", text)}
            />
          </View>
        </View>

        {/* Color Presets Section */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Paleta de Cores
            </Text>
            <HelpIcon
              title="Paleta de Cores"
              description="Escolha um preset de cores ou personalize manualmente. As cores serão aplicadas em todo o app."
              examples={[
                "Cor primária: botões principais, links",
                "Cor secundária: elementos de destaque",
                "Cor de acento: notificações, badges",
              ]}
            />
          </View>

          <Text style={[styles.presetsLabel, { color: colors.muted }]}>
            Presets Disponíveis:
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsScroll}>
            {COLOR_PRESETS.map((preset, index) => (
              <Pressable
                key={index}
                onPress={() => applyPreset(preset)}
                style={({ pressed }) => [
                  styles.presetCard,
                  { backgroundColor: colors.background, borderColor: colors.border },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <View style={styles.presetColors}>
                  <View style={[styles.presetColorDot, { backgroundColor: preset.primary }]} />
                  <View style={[styles.presetColorDot, { backgroundColor: preset.secondary }]} />
                  <View style={[styles.presetColorDot, { backgroundColor: preset.accent }]} />
                </View>
                <Text style={[styles.presetName, { color: colors.foreground }]} numberOfLines={1}>
                  {preset.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Custom Colors */}
          <View style={styles.customColors}>
            <View style={styles.colorRow}>
              <Text style={[styles.colorLabel, { color: colors.foreground }]}>Cor Primária</Text>
              <View style={styles.colorInput}>
                <View style={[styles.colorPreview, { backgroundColor: config.primaryColor }]} />
                <TextInput
                  style={[styles.colorTextInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
                  value={config.primaryColor}
                  onChangeText={(text) => updateConfig("primaryColor", text)}
                  maxLength={7}
                />
              </View>
            </View>

            <View style={styles.colorRow}>
              <Text style={[styles.colorLabel, { color: colors.foreground }]}>Cor Secundária</Text>
              <View style={styles.colorInput}>
                <View style={[styles.colorPreview, { backgroundColor: config.secondaryColor }]} />
                <TextInput
                  style={[styles.colorTextInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
                  value={config.secondaryColor}
                  onChangeText={(text) => updateConfig("secondaryColor", text)}
                  maxLength={7}
                />
              </View>
            </View>

            <View style={styles.colorRow}>
              <Text style={[styles.colorLabel, { color: colors.foreground }]}>Cor de Acento</Text>
              <View style={styles.colorInput}>
                <View style={[styles.colorPreview, { backgroundColor: config.accentColor }]} />
                <TextInput
                  style={[styles.colorTextInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
                  value={config.accentColor}
                  onChangeText={(text) => updateConfig("accentColor", text)}
                  maxLength={7}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Font Section */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Tipografia
            </Text>
            <HelpIcon
              title="Tipografia"
              description="Escolha a fonte que será usada em todo o aplicativo."
              examples={[
                "Inter: moderna e legível",
                "Roboto: clássica do Google",
                "Montserrat: elegante e profissional",
              ]}
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.fontsScroll}>
            {AVAILABLE_FONTS.map((font) => (
              <Pressable
                key={font.value}
                onPress={() => updateConfig("fontFamily", font.value)}
                style={({ pressed }) => [
                  styles.fontCard,
                  { 
                    backgroundColor: config.fontFamily === font.value ? config.primaryColor : colors.background,
                    borderColor: config.fontFamily === font.value ? config.primaryColor : colors.border,
                  },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text
                  style={[
                    styles.fontName,
                    { 
                      color: config.fontFamily === font.value ? "#fff" : colors.foreground,
                      fontFamily: font.value,
                    },
                  ]}
                >
                  {font.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Preview Section */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Preview
          </Text>
          
          <View style={[styles.previewCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <View style={[styles.previewHeader, { backgroundColor: config.primaryColor }]}>
              {config.logoUrl ? (
                <Image source={{ uri: config.logoUrl }} style={styles.previewLogo} />
              ) : (
                <View style={styles.previewLogoPlaceholder}>
                  <IconSymbol name="building.2.fill" size={24} color="#fff" />
                </View>
              )}
              <Text style={styles.previewCompanyName}>
                {config.companyName || "Nome da Empresa"}
              </Text>
            </View>
            
            <View style={styles.previewContent}>
              <Text style={[styles.previewTitle, { color: colors.foreground }]}>
                Exemplo de Título
              </Text>
              <Text style={[styles.previewText, { color: colors.muted }]}>
                Este é um exemplo de como o texto aparecerá no aplicativo com as cores personalizadas.
              </Text>
              
              <View style={styles.previewButtons}>
                <View style={[styles.previewButton, { backgroundColor: config.primaryColor }]}>
                  <Text style={styles.previewButtonText}>Botão Primário</Text>
                </View>
                <View style={[styles.previewButton, { backgroundColor: config.secondaryColor }]}>
                  <Text style={styles.previewButtonText}>Botão Secundário</Text>
                </View>
              </View>
              
              <View style={[styles.previewBadge, { backgroundColor: config.accentColor + "20" }]}>
                <Text style={[styles.previewBadgeText, { color: config.accentColor }]}>
                  Badge de Acento
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Save Button */}
        <Pressable
          onPress={handleSave}
          disabled={!hasChanges || isSaving}
          style={({ pressed }) => [
            styles.saveButton,
            { backgroundColor: hasChanges ? config.primaryColor : colors.muted },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? "Salvando..." : "Salvar Personalização"}
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  logoUpload: {
    width: 120,
    height: 120,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    overflow: "hidden",
  },
  logoImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  logoPlaceholder: {
    alignItems: "center",
    gap: 8,
  },
  logoPlaceholderText: {
    fontSize: 12,
    textAlign: "center",
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  presetsLabel: {
    fontSize: 14,
    marginBottom: 12,
  },
  presetsScroll: {
    marginBottom: 20,
  },
  presetCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 12,
    minWidth: 100,
    alignItems: "center",
  },
  presetColors: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 8,
  },
  presetColorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  presetName: {
    fontSize: 12,
    fontWeight: "500",
  },
  customColors: {
    gap: 16,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  colorLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  colorInput: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  colorPreview: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  colorTextInput: {
    width: 100,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  fontsScroll: {
    marginTop: 8,
  },
  fontCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 12,
  },
  fontName: {
    fontSize: 14,
    fontWeight: "500",
  },
  previewCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginTop: 12,
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  previewLogo: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  previewLogoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  previewCompanyName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  previewContent: {
    padding: 16,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  previewButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  previewButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  previewButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  previewBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  previewBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
