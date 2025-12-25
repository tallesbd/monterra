import { Text, View, TouchableOpacity, TextInput, Platform, Alert } from "react-native";
import { useState, useEffect, useRef } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { GestureDetector, Gesture, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { checklistService, ChecklistExecution } from "@/lib/checklist-service";

export default function SignatureScreen() {
  const colors = useColors();
  const { executionId } = useLocalSearchParams<{ executionId: string }>();
  const [execution, setExecution] = useState<ChecklistExecution | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notes, setNotes] = useState("");
  const [paths, setPaths] = useState<string[]>([]);
  const [currentPath, setCurrentPath] = useState<string>("");

  const handleHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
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
      setExecution(exec);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToPath = (x: number, y: number, isStart: boolean) => {
    if (isStart) {
      setCurrentPath(`M${x},${y}`);
    } else {
      setCurrentPath((prev) => `${prev} L${x},${y}`);
    }
  };

  const finishPath = () => {
    if (currentPath) {
      setPaths((prev) => [...prev, currentPath]);
      setCurrentPath("");
    }
  };

  const clearSignature = () => {
    handleHaptic();
    setPaths([]);
    setCurrentPath("");
  };

  const panGesture = Gesture.Pan()
    .onStart((event) => {
      runOnJS(addToPath)(event.x, event.y, true);
    })
    .onUpdate((event) => {
      runOnJS(addToPath)(event.x, event.y, false);
    })
    .onEnd(() => {
      runOnJS(finishPath)();
    });

  const handleComplete = async () => {
    if (!execution) return;

    if (paths.length === 0) {
      Alert.alert("Assinatura Necessária", "Por favor, assine no campo abaixo para finalizar a vistoria.");
      return;
    }

    setIsSaving(true);
    handleHaptic();

    try {
      // Converter paths para string de assinatura
      const signatureData = JSON.stringify(paths);

      const completed = await checklistService.completeExecution(
        execution.id,
        signatureData,
        notes || undefined
      );

      if (completed) {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        Alert.alert(
          "Vistoria Concluída",
          "A vistoria foi finalizada com sucesso!",
          [
            {
              text: "OK",
              onPress: () => router.replace("/technician/checklists" as any),
            },
          ]
        );
      } else {
        Alert.alert("Erro", "Não foi possível finalizar a vistoria");
      }
    } catch (error) {
      console.error("Erro ao finalizar:", error);
      Alert.alert("Erro", "Ocorreu um erro ao finalizar a vistoria");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !execution) {
    return (
      <ScreenContainer edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

  const hasSignature = paths.length > 0 || currentPath.length > 0;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
            <Text className="text-lg font-semibold text-foreground">Finalizar Vistoria</Text>
            <Text className="text-xs text-muted">Assine para confirmar</Text>
          </View>
        </View>

        <View className="flex-1 p-4">
          {/* Resumo */}
          <View className="bg-surface rounded-xl p-4 border border-border mb-4">
            <Text className="text-sm font-medium text-foreground mb-2">Resumo da Vistoria</Text>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs text-muted">Template</Text>
              <Text className="text-xs text-foreground">{execution.templateName}</Text>
            </View>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs text-muted">Local</Text>
              <Text className="text-xs text-foreground">
                {execution.unit} • {execution.location}
              </Text>
            </View>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs text-muted">Técnico</Text>
              <Text className="text-xs text-foreground">{execution.executedBy}</Text>
            </View>
            <View className="flex-row items-center justify-between pt-2 border-t border-border">
              <View className="flex-1 items-center">
                <Text className="text-lg font-bold text-foreground">{execution.completedItems}</Text>
                <Text className="text-xs text-muted">Respondidos</Text>
              </View>
              <View className="flex-1 items-center border-l border-border">
                <Text className="text-lg font-bold text-success">{execution.passedItems}</Text>
                <Text className="text-xs text-muted">OK</Text>
              </View>
              <View className="flex-1 items-center border-l border-border">
                <Text className="text-lg font-bold text-error">{execution.failedItems}</Text>
                <Text className="text-xs text-muted">Falhas</Text>
              </View>
            </View>
          </View>

          {/* Observações */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-foreground mb-2">Observações Finais</Text>
            <TextInput
              className="bg-surface rounded-xl border border-border px-4 py-3 text-sm text-foreground min-h-[80px]"
              placeholder="Adicione observações gerais sobre a vistoria (opcional)"
              placeholderTextColor={colors.muted}
              value={notes}
              onChangeText={setNotes}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Assinatura */}
          <View className="flex-1 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm font-medium text-foreground">Assinatura Digital *</Text>
              {hasSignature && (
                <TouchableOpacity onPress={clearSignature}>
                  <Text className="text-xs text-error">Limpar</Text>
                </TouchableOpacity>
              )}
            </View>
            <View className="flex-1 bg-white rounded-xl border-2 border-dashed border-border overflow-hidden">
              <GestureDetector gesture={panGesture}>
                <View style={{ flex: 1 }}>
                  <Svg style={{ flex: 1 }}>
                    {paths.map((path, index) => (
                      <Path
                        key={index}
                        d={path}
                        stroke={colors.foreground}
                        strokeWidth={2}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                    {currentPath && (
                      <Path
                        d={currentPath}
                        stroke={colors.foreground}
                        strokeWidth={2}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </Svg>
                  {!hasSignature && (
                    <View className="absolute inset-0 items-center justify-center">
                      <IconSymbol name="pencil.tip" size={32} color={colors.border} />
                      <Text className="text-sm text-muted mt-2">Assine aqui</Text>
                    </View>
                  )}
                </View>
              </GestureDetector>
            </View>
          </View>

          {/* Botão Finalizar */}
          <TouchableOpacity
            className={`rounded-xl p-4 items-center ${
              isSaving || !hasSignature ? "bg-primary/50" : "bg-primary"
            }`}
            activeOpacity={0.8}
            onPress={handleComplete}
            disabled={isSaving || !hasSignature}
          >
            <View className="flex-row items-center">
              <IconSymbol name="checkmark.seal.fill" size={20} color="#fff" />
              <Text className="text-base font-semibold text-white ml-2">
                {isSaving ? "Finalizando..." : "Concluir Vistoria"}
              </Text>
            </View>
          </TouchableOpacity>

          <Text className="text-xs text-muted text-center mt-3">
            Ao assinar, você confirma que todas as informações estão corretas
          </Text>
        </View>
      </ScreenContainer>
    </GestureHandlerRootView>
  );
}
