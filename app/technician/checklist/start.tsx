import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, Alert } from "react-native";
import { useState, useEffect } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  checklistService,
  ChecklistTemplate,
  CHECKLIST_CATEGORIES,
} from "@/lib/checklist-service";

export default function StartChecklistScreen() {
  const colors = useColors();
  const { templateId } = useLocalSearchParams<{ templateId: string }>();
  const [template, setTemplate] = useState<ChecklistTemplate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  // Campos do formulário
  const [property, setProperty] = useState("Edifício Grand Palais");
  const [unit, setUnit] = useState("");
  const [location, setLocation] = useState("");
  const [executedBy, setExecutedBy] = useState("João Silva");
  const [executedByRole, setExecutedByRole] = useState("Técnico AT");
  const [useGPS, setUseGPS] = useState(true);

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

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const loadTemplate = async () => {
    if (!templateId) {
      router.back();
      return;
    }

    try {
      await checklistService.initialize();
      const tpl = checklistService.getTemplateById(templateId);
      if (tpl) {
        setTemplate(tpl);
      } else {
        Alert.alert("Erro", "Template não encontrado");
        router.back();
      }
    } catch (error) {
      console.error("Erro ao carregar template:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartChecklist = async () => {
    if (!template) return;

    // Validação
    if (!unit.trim()) {
      Alert.alert("Atenção", "Informe a unidade/apartamento");
      return;
    }
    if (!location.trim()) {
      Alert.alert("Atenção", "Informe a localização da vistoria");
      return;
    }

    setIsStarting(true);
    handleHaptic();

    try {
      let gpsLocation: { latitude: number; longitude: number } | undefined;

      if (useGPS) {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const loc = await Location.getCurrentPositionAsync({});
          gpsLocation = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          };
        }
      }

      const execution = await checklistService.startExecution(
        template.id,
        property,
        unit,
        location,
        executedBy,
        executedByRole,
        gpsLocation
      );

      if (execution) {
        router.replace(`/technician/checklist/execute?executionId=${execution.id}` as any);
      } else {
        Alert.alert("Erro", "Não foi possível iniciar a vistoria");
      }
    } catch (error) {
      console.error("Erro ao iniciar checklist:", error);
      Alert.alert("Erro", "Ocorreu um erro ao iniciar a vistoria");
    } finally {
      setIsStarting(false);
    }
  };

  if (isLoading || !template) {
    return (
      <ScreenContainer edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

  const categoryConfig = CHECKLIST_CATEGORIES[template.category];

  return (
    <ScreenContainer edges={["top", "left", "right"]}>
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
          <Text className="text-lg font-semibold text-foreground">Iniciar Vistoria</Text>
          <Text className="text-xs text-muted">Preencha os dados para começar</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* Template Info */}
        <View className="bg-surface rounded-xl p-4 border border-border mb-6">
          <View className="flex-row items-center mb-3">
            <View
              className="w-12 h-12 rounded-xl items-center justify-center mr-3"
              style={{ backgroundColor: `${getColorValue(categoryConfig.color)}20` }}
            >
              <IconSymbol
                name={categoryConfig.icon as IconSymbolName}
                size={24}
                color={getColorValue(categoryConfig.color)}
              />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-foreground">{template.name}</Text>
              <Text className="text-xs text-muted">{template.description}</Text>
            </View>
          </View>
          <View className="flex-row items-center pt-3 border-t border-border">
            <View className="flex-1 flex-row items-center">
              <IconSymbol name="checklist" size={14} color={colors.muted} />
              <Text className="text-xs text-muted ml-1">{template.items.length} itens</Text>
            </View>
            <View
              className="px-2 py-1 rounded"
              style={{ backgroundColor: `${getColorValue(categoryConfig.color)}15` }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: getColorValue(categoryConfig.color) }}
              >
                {categoryConfig.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Formulário */}
        <Text className="text-sm font-medium text-foreground mb-3">Dados da Vistoria</Text>

        {/* Empreendimento */}
        <View className="mb-4">
          <Text className="text-xs text-muted mb-1">Empreendimento</Text>
          <View className="bg-surface rounded-xl border border-border px-4 py-3">
            <Text className="text-sm text-foreground">{property}</Text>
          </View>
        </View>

        {/* Unidade */}
        <View className="mb-4">
          <Text className="text-xs text-muted mb-1">Unidade / Apartamento *</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-sm text-foreground"
            placeholder="Ex: Apt 1502, Cobertura 2401"
            placeholderTextColor={colors.muted}
            value={unit}
            onChangeText={setUnit}
          />
        </View>

        {/* Localização */}
        <View className="mb-4">
          <Text className="text-xs text-muted mb-1">Localização da Vistoria *</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-sm text-foreground"
            placeholder="Ex: Cozinha, Banheiro Suite, Área Externa"
            placeholderTextColor={colors.muted}
            value={location}
            onChangeText={setLocation}
          />
        </View>

        {/* Técnico */}
        <View className="mb-4">
          <Text className="text-xs text-muted mb-1">Técnico Responsável</Text>
          <TextInput
            className="bg-surface rounded-xl border border-border px-4 py-3 text-sm text-foreground"
            placeholder="Nome do técnico"
            placeholderTextColor={colors.muted}
            value={executedBy}
            onChangeText={setExecutedBy}
          />
        </View>

        {/* GPS */}
        <TouchableOpacity
          className="flex-row items-center justify-between bg-surface rounded-xl border border-border p-4 mb-6"
          activeOpacity={0.8}
          onPress={() => {
            handleHaptic();
            setUseGPS(!useGPS);
          }}
        >
          <View className="flex-row items-center flex-1">
            <View className="w-10 h-10 rounded-lg bg-primary/10 items-center justify-center mr-3">
              <IconSymbol name="location.fill" size={20} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-foreground">Registrar Localização GPS</Text>
              <Text className="text-xs text-muted">Adicionar coordenadas à vistoria</Text>
            </View>
          </View>
          <View
            className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
              useGPS ? "bg-primary border-primary" : "border-border"
            }`}
          >
            {useGPS && <IconSymbol name="checkmark" size={14} color="#fff" />}
          </View>
        </TouchableOpacity>

        {/* Preview dos itens */}
        <Text className="text-sm font-medium text-foreground mb-3">
          Itens do Checklist ({template.items.length})
        </Text>
        <View className="bg-surface rounded-xl border border-border mb-6">
          {template.items.slice(0, 5).map((item, index) => (
            <View
              key={item.id}
              className={`flex-row items-center p-3 ${
                index < Math.min(template.items.length, 5) - 1 ? "border-b border-border" : ""
              }`}
            >
              <View className="w-6 h-6 rounded-full bg-background border border-border items-center justify-center mr-3">
                <Text className="text-xs text-muted">{index + 1}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-sm text-foreground">{item.label}</Text>
                {item.required && (
                  <Text className="text-xs text-error">Obrigatório</Text>
                )}
              </View>
              <View className="w-6 h-6 rounded bg-muted/20 items-center justify-center">
                <IconSymbol
                  name={
                    item.type === "checkbox"
                      ? "checkmark"
                      : item.type === "photo"
                      ? "camera.fill"
                      : item.type === "number"
                      ? "number"
                      : "text.alignleft"
                  }
                  size={12}
                  color={colors.muted}
                />
              </View>
            </View>
          ))}
          {template.items.length > 5 && (
            <View className="p-3 items-center">
              <Text className="text-xs text-muted">
                + {template.items.length - 5} itens adicionais
              </Text>
            </View>
          )}
        </View>

        {/* Botão Iniciar */}
        <TouchableOpacity
          className={`rounded-xl p-4 items-center ${isStarting ? "bg-primary/50" : "bg-primary"}`}
          activeOpacity={0.8}
          onPress={handleStartChecklist}
          disabled={isStarting}
        >
          <View className="flex-row items-center">
            <IconSymbol name="play.fill" size={20} color="#fff" />
            <Text className="text-base font-semibold text-white ml-2">
              {isStarting ? "Iniciando..." : "Iniciar Vistoria"}
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}
