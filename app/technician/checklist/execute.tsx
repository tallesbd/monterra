import { ScrollView, Text, View, TouchableOpacity, TextInput, Platform, Alert, KeyboardAvoidingView } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  checklistService,
  ChecklistExecution,
  ChecklistTemplate,
  ChecklistItemTemplate,
  ChecklistItemResponse,
} from "@/lib/checklist-service";

export default function ExecuteChecklistScreen() {
  const colors = useColors();
  const { executionId } = useLocalSearchParams<{ executionId: string }>();
  const [execution, setExecution] = useState<ChecklistExecution | null>(null);
  const [template, setTemplate] = useState<ChecklistTemplate | null>(null);
  const [responses, setResponses] = useState<Map<string, ChecklistItemResponse>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);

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
    loadData();
  }, [executionId]);

  const loadData = async () => {
    if (!executionId) {
      router.back();
      return;
    }

    try {
      await checklistService.initialize();
      const exec = checklistService.getExecutionById(executionId);
      if (!exec) {
        Alert.alert("Erro", "Execução não encontrada");
        router.back();
        return;
      }

      const tpl = checklistService.getTemplateById(exec.templateId);
      if (!tpl) {
        Alert.alert("Erro", "Template não encontrado");
        router.back();
        return;
      }

      setExecution(exec);
      setTemplate(tpl);

      // Carregar respostas existentes
      const responseMap = new Map<string, ChecklistItemResponse>();
      exec.responses.forEach((r) => responseMap.set(r.itemId, r));
      setResponses(responseMap);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateResponse = useCallback(
    async (itemId: string, value: boolean | string | number | null, photos?: string[], notes?: string) => {
      if (!execution) return;

      const updatedExec = await checklistService.updateItemResponse(
        execution.id,
        itemId,
        value,
        photos,
        notes
      );

      if (updatedExec) {
        setExecution(updatedExec);
        const newResponses = new Map(responses);
        newResponses.set(itemId, {
          itemId,
          value,
          photos,
          notes,
          timestamp: new Date().toISOString(),
        });
        setResponses(newResponses);
      }
    },
    [execution, responses]
  );

  const handleTakePhoto = async (itemId: string) => {
    handleHaptic();

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão Necessária", "Precisamos de acesso à câmera para tirar fotos.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: "images",
      quality: 0.8,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets[0]) {
      const currentResponse = responses.get(itemId);
      const currentPhotos = currentResponse?.photos || [];
      const newPhotos = [...currentPhotos, result.assets[0].uri];
      await updateResponse(itemId, newPhotos.length > 0, newPhotos);
    }
  };

  const handleFinish = async () => {
    if (!execution || !template) return;

    // Verificar itens obrigatórios
    const missingRequired = template.items.filter((item) => {
      if (!item.required) return false;
      const response = responses.get(item.id);
      return !response || response.value === null || response.value === undefined;
    });

    if (missingRequired.length > 0) {
      Alert.alert(
        "Itens Obrigatórios",
        `Existem ${missingRequired.length} itens obrigatórios não preenchidos. Deseja continuar mesmo assim?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Continuar",
            onPress: () => router.push(`/technician/checklist/signature?executionId=${execution.id}` as any),
          },
        ]
      );
      return;
    }

    router.push(`/technician/checklist/signature?executionId=${execution.id}` as any);
  };

  const handleCancel = () => {
    Alert.alert(
      "Cancelar Vistoria",
      "Tem certeza que deseja cancelar esta vistoria? Os dados preenchidos serão perdidos.",
      [
        { text: "Não", style: "cancel" },
        {
          text: "Sim, Cancelar",
          style: "destructive",
          onPress: async () => {
            if (execution) {
              await checklistService.cancelExecution(execution.id);
              router.back();
            }
          },
        },
      ]
    );
  };

  const renderCheckboxItem = (item: ChecklistItemTemplate) => {
    const response = responses.get(item.id);
    const value = response?.value as boolean | null;

    return (
      <View className="flex-row items-center">
        <TouchableOpacity
          className={`w-12 h-12 rounded-xl items-center justify-center mr-2 ${
            value === true ? "bg-success" : "bg-surface border border-border"
          }`}
          onPress={() => {
            handleHaptic();
            updateResponse(item.id, value === true ? null : true);
          }}
        >
          <IconSymbol name="checkmark" size={24} color={value === true ? "#fff" : colors.muted} />
        </TouchableOpacity>
        <TouchableOpacity
          className={`w-12 h-12 rounded-xl items-center justify-center ${
            value === false ? "bg-error" : "bg-surface border border-border"
          }`}
          onPress={() => {
            handleHaptic();
            updateResponse(item.id, value === false ? null : false);
          }}
        >
          <IconSymbol name="xmark" size={24} color={value === false ? "#fff" : colors.muted} />
        </TouchableOpacity>
      </View>
    );
  };

  const renderTextItem = (item: ChecklistItemTemplate) => {
    const response = responses.get(item.id);
    const value = (response?.value as string) || "";

    return (
      <TextInput
        className="bg-surface rounded-xl border border-border px-4 py-3 text-sm text-foreground min-h-[80px]"
        placeholder="Digite sua observação..."
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={(text) => updateResponse(item.id, text || null)}
        multiline
        textAlignVertical="top"
      />
    );
  };

  const renderNumberItem = (item: ChecklistItemTemplate) => {
    const response = responses.get(item.id);
    const value = response?.value as number | null;

    return (
      <View className="flex-row items-center">
        <TextInput
          className="flex-1 bg-surface rounded-xl border border-border px-4 py-3 text-sm text-foreground"
          placeholder={`${item.minValue || 0} - ${item.maxValue || 100}`}
          placeholderTextColor={colors.muted}
          value={value !== null && value !== undefined ? String(value) : ""}
          onChangeText={(text) => {
            const num = parseFloat(text);
            updateResponse(item.id, isNaN(num) ? null : num);
          }}
          keyboardType="numeric"
        />
        {item.unit && (
          <View className="ml-2 px-3 py-3 bg-surface rounded-xl border border-border">
            <Text className="text-sm text-muted">{item.unit}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderPhotoItem = (item: ChecklistItemTemplate) => {
    const response = responses.get(item.id);
    const photos = response?.photos || [];

    return (
      <View>
        <TouchableOpacity
          className="bg-primary/10 border-2 border-dashed border-primary rounded-xl p-4 items-center mb-3"
          onPress={() => handleTakePhoto(item.id)}
        >
          <IconSymbol name="camera.fill" size={32} color={colors.primary} />
          <Text className="text-sm font-medium text-primary mt-2">Tirar Foto</Text>
        </TouchableOpacity>

        {photos.length > 0 && (
          <View className="flex-row flex-wrap">
            {photos.map((photo, index) => (
              <View
                key={index}
                className="w-16 h-16 rounded-lg bg-surface border border-border mr-2 mb-2 items-center justify-center"
              >
                <IconSymbol name="photo.fill" size={24} color={colors.success} />
                <Text className="text-xs text-muted mt-1">{index + 1}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderRatingItem = (item: ChecklistItemTemplate) => {
    const response = responses.get(item.id);
    const value = (response?.value as number) || 0;

    return (
      <View className="flex-row items-center justify-center">
        {[1, 2, 3, 4, 5].map((rating) => (
          <TouchableOpacity
            key={rating}
            className="mx-1"
            onPress={() => {
              handleHaptic();
              updateResponse(item.id, rating);
            }}
          >
            <IconSymbol
              name="star.fill"
              size={36}
              color={rating <= value ? colors.warning : colors.border}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderItem = (item: ChecklistItemTemplate, index: number) => {
    const response = responses.get(item.id);
    const isCompleted = response && response.value !== null && response.value !== undefined;

    return (
      <View
        key={item.id}
        className={`bg-surface rounded-xl border p-4 mb-3 ${
          isCompleted ? "border-success/50" : "border-border"
        }`}
      >
        {/* Header */}
        <View className="flex-row items-start mb-3">
          <View
            className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
              isCompleted ? "bg-success" : "bg-background border border-border"
            }`}
          >
            {isCompleted ? (
              <IconSymbol name="checkmark" size={16} color="#fff" />
            ) : (
              <Text className="text-xs text-muted">{index + 1}</Text>
            )}
          </View>
          <View className="flex-1">
            <Text className="text-sm font-medium text-foreground">{item.label}</Text>
            {item.description && (
              <Text className="text-xs text-muted mt-0.5">{item.description}</Text>
            )}
            {item.required && (
              <Text className="text-xs text-error mt-1">* Obrigatório</Text>
            )}
          </View>
        </View>

        {/* Input */}
        {item.type === "checkbox" && renderCheckboxItem(item)}
        {item.type === "text" && renderTextItem(item)}
        {item.type === "number" && renderNumberItem(item)}
        {item.type === "photo" && renderPhotoItem(item)}
        {item.type === "rating" && renderRatingItem(item)}
      </View>
    );
  };

  if (isLoading || !execution || !template) {
    return (
      <ScreenContainer edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

  const progress = template.items.length > 0
    ? Math.round((execution.completedItems / template.items.length) * 100)
    : 0;

  return (
    <ScreenContainer edges={["top", "left", "right"]}>
      {/* Header */}
      <View className="px-4 py-3 border-b border-border">
        <View className="flex-row items-center mb-2">
          <TouchableOpacity
            className="w-10 h-10 rounded-full bg-surface items-center justify-center mr-3"
            onPress={handleCancel}
          >
            <IconSymbol name="xmark" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-lg font-semibold text-foreground" numberOfLines={1}>
              {template.name}
            </Text>
            <Text className="text-xs text-muted">
              {execution.unit} • {execution.location}
            </Text>
          </View>
          <TouchableOpacity
            className="px-4 py-2 bg-primary rounded-lg"
            onPress={handleFinish}
          >
            <Text className="text-sm font-medium text-white">Finalizar</Text>
          </TouchableOpacity>
        </View>

        {/* Progress */}
        <View className="flex-row items-center">
          <View className="flex-1 h-2 bg-background rounded-full overflow-hidden mr-3">
            <View
              className="h-full bg-primary rounded-full"
              style={{ width: `${progress}%` }}
            />
          </View>
          <Text className="text-xs font-medium text-foreground">
            {execution.completedItems}/{template.items.length}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        >
          {template.items.map((item, index) => renderItem(item, index))}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
