import { ScrollView, Text, View, TouchableOpacity, Platform, RefreshControl } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  checklistService,
  ChecklistTemplate,
  ChecklistExecution,
  CHECKLIST_CATEGORIES,
} from "@/lib/checklist-service";

type TabType = "templates" | "history";

export default function ChecklistsScreen() {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<TabType>("templates");
  const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
  const [executions, setExecutions] = useState<ChecklistExecution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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

  const loadData = useCallback(async () => {
    try {
      await checklistService.initialize();
      setTemplates(checklistService.getTemplates());
      setExecutions(checklistService.getExecutions());
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  const stats = checklistService.getStatistics();

  const getStatusConfig = (status: ChecklistExecution["status"]) => {
    switch (status) {
      case "completed":
        return { label: "Concluído", color: "success", icon: "checkmark.circle.fill" as IconSymbolName };
      case "in_progress":
        return { label: "Em Andamento", color: "warning", icon: "clock.fill" as IconSymbolName };
      case "cancelled":
        return { label: "Cancelado", color: "error", icon: "xmark.circle.fill" as IconSymbolName };
      default:
        return { label: status, color: "muted", icon: "questionmark.circle.fill" as IconSymbolName };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderTemplateCard = (template: ChecklistTemplate) => {
    const categoryConfig = CHECKLIST_CATEGORIES[template.category];
    
    return (
      <TouchableOpacity
        key={template.id}
        className="bg-surface rounded-xl p-4 border border-border mb-3"
        activeOpacity={0.8}
        onPress={() => {
          handleHaptic();
          router.push(`/technician/checklist/start?templateId=${template.id}` as any);
        }}
      >
        <View className="flex-row items-start">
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
            <View className="flex-row items-center mb-1">
              <Text className="text-base font-semibold text-foreground flex-1">
                {template.name}
              </Text>
              {template.isDefault && (
                <View className="bg-primary/10 px-2 py-0.5 rounded">
                  <Text className="text-xs text-primary font-medium">Padrão</Text>
                </View>
              )}
            </View>
            <Text className="text-xs text-muted mb-2" numberOfLines={2}>
              {template.description}
            </Text>
            <View className="flex-row items-center">
              <View
                className="px-2 py-1 rounded mr-2"
                style={{ backgroundColor: `${getColorValue(categoryConfig.color)}15` }}
              >
                <Text
                  className="text-xs font-medium"
                  style={{ color: getColorValue(categoryConfig.color) }}
                >
                  {categoryConfig.label}
                </Text>
              </View>
              <Text className="text-xs text-muted">
                {template.items.length} itens
              </Text>
            </View>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.muted} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderExecutionCard = (execution: ChecklistExecution) => {
    const statusConfig = getStatusConfig(execution.status);
    const completionRate = execution.totalItems > 0
      ? Math.round((execution.completedItems / execution.totalItems) * 100)
      : 0;

    return (
      <TouchableOpacity
        key={execution.id}
        className="bg-surface rounded-xl p-4 border border-border mb-3"
        activeOpacity={0.8}
        onPress={() => {
          handleHaptic();
          if (execution.status === "in_progress") {
            router.push(`/technician/checklist/execute?executionId=${execution.id}` as any);
          } else {
            router.push(`/technician/checklist/view?executionId=${execution.id}` as any);
          }
        }}
      >
        <View className="flex-row items-start mb-3">
          <View
            className="w-10 h-10 rounded-lg items-center justify-center mr-3"
            style={{ backgroundColor: `${getColorValue(statusConfig.color)}20` }}
          >
            <IconSymbol
              name={statusConfig.icon}
              size={20}
              color={getColorValue(statusConfig.color)}
            />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-foreground mb-0.5">
              {execution.templateName}
            </Text>
            <Text className="text-xs text-muted">
              {execution.property} • {execution.unit}
            </Text>
          </View>
          <View
            className="px-2 py-1 rounded"
            style={{ backgroundColor: `${getColorValue(statusConfig.color)}15` }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: getColorValue(statusConfig.color) }}
            >
              {statusConfig.label}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View className="mb-3">
          <View className="flex-row justify-between mb-1">
            <Text className="text-xs text-muted">Progresso</Text>
            <Text className="text-xs text-foreground font-medium">{completionRate}%</Text>
          </View>
          <View className="h-2 bg-background rounded-full overflow-hidden">
            <View
              className="h-full rounded-full"
              style={{
                width: `${completionRate}%`,
                backgroundColor: getColorValue(statusConfig.color),
              }}
            />
          </View>
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <IconSymbol name="person.fill" size={12} color={colors.muted} />
            <Text className="text-xs text-muted ml-1">{execution.executedBy}</Text>
          </View>
          <Text className="text-xs text-muted">{formatDate(execution.startedAt)}</Text>
        </View>

        {execution.status === "completed" && (
          <View className="flex-row items-center mt-3 pt-3 border-t border-border">
            <View className="flex-1 flex-row items-center">
              <IconSymbol name="checkmark.circle.fill" size={14} color={colors.success} />
              <Text className="text-xs text-success ml-1">{execution.passedItems} OK</Text>
            </View>
            <View className="flex-1 flex-row items-center">
              <IconSymbol name="xmark.circle.fill" size={14} color={colors.error} />
              <Text className="text-xs text-error ml-1">{execution.failedItems} Falhas</Text>
            </View>
            <View className="flex-1 flex-row items-center justify-end">
              <IconSymbol name="doc.text.fill" size={14} color={colors.primary} />
              <Text className="text-xs text-primary ml-1">Ver Relatório</Text>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <ScreenContainer edges={["top", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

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
          <Text className="text-lg font-semibold text-foreground">Checklists de Inspeção</Text>
          <Text className="text-xs text-muted">Templates e histórico de vistorias</Text>
        </View>
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-primary items-center justify-center"
          onPress={() => {
            handleHaptic();
            router.push("/technician/checklist/new-template" as any);
          }}
        >
          <IconSymbol name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View className="flex-row px-4 py-3 bg-surface border-b border-border">
        <View className="flex-1 items-center">
          <Text className="text-lg font-bold text-foreground">{stats.total}</Text>
          <Text className="text-xs text-muted">Total</Text>
        </View>
        <View className="flex-1 items-center border-l border-border">
          <Text className="text-lg font-bold text-success">{stats.completed}</Text>
          <Text className="text-xs text-muted">Concluídos</Text>
        </View>
        <View className="flex-1 items-center border-l border-border">
          <Text className="text-lg font-bold text-warning">{stats.inProgress}</Text>
          <Text className="text-xs text-muted">Em Andamento</Text>
        </View>
        <View className="flex-1 items-center border-l border-border">
          <Text className="text-lg font-bold text-primary">
            {Math.round(stats.averageCompletionRate)}%
          </Text>
          <Text className="text-xs text-muted">Taxa Média</Text>
        </View>
      </View>

      {/* Tabs */}
      <View className="flex-row px-4 py-2 bg-background">
        <TouchableOpacity
          className={`flex-1 py-2 rounded-lg mr-2 ${
            activeTab === "templates" ? "bg-primary" : "bg-surface"
          }`}
          onPress={() => {
            handleHaptic();
            setActiveTab("templates");
          }}
        >
          <Text
            className={`text-sm font-medium text-center ${
              activeTab === "templates" ? "text-white" : "text-muted"
            }`}
          >
            Templates ({templates.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-2 rounded-lg ${
            activeTab === "history" ? "bg-primary" : "bg-surface"
          }`}
          onPress={() => {
            handleHaptic();
            setActiveTab("history");
          }}
        >
          <Text
            className={`text-sm font-medium text-center ${
              activeTab === "history" ? "text-white" : "text-muted"
            }`}
          >
            Histórico ({executions.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === "templates" ? (
          <>
            {/* Templates por categoria */}
            {Object.entries(CHECKLIST_CATEGORIES).map(([category, config]) => {
              const categoryTemplates = templates.filter((t) => t.category === category);
              if (categoryTemplates.length === 0) return null;

              return (
                <View key={category} className="mb-4">
                  <View className="flex-row items-center mb-3">
                    <IconSymbol
                      name={config.icon as IconSymbolName}
                      size={16}
                      color={getColorValue(config.color)}
                    />
                    <Text className="text-sm font-medium text-foreground ml-2">
                      {config.label}
                    </Text>
                    <Text className="text-xs text-muted ml-2">
                      ({categoryTemplates.length})
                    </Text>
                  </View>
                  {categoryTemplates.map(renderTemplateCard)}
                </View>
              );
            })}
          </>
        ) : (
          <>
            {executions.length === 0 ? (
              <View className="items-center py-12">
                <IconSymbol name="doc.text.fill" size={48} color={colors.muted} />
                <Text className="text-base font-medium text-foreground mt-4">
                  Nenhuma vistoria realizada
                </Text>
                <Text className="text-sm text-muted mt-1 text-center">
                  Selecione um template para iniciar uma nova inspeção
                </Text>
              </View>
            ) : (
              <>
                {/* Em andamento */}
                {executions.filter((e) => e.status === "in_progress").length > 0 && (
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-foreground mb-3">
                      Em Andamento
                    </Text>
                    {executions
                      .filter((e) => e.status === "in_progress")
                      .map(renderExecutionCard)}
                  </View>
                )}

                {/* Concluídos */}
                {executions.filter((e) => e.status === "completed").length > 0 && (
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-foreground mb-3">
                      Concluídos
                    </Text>
                    {executions
                      .filter((e) => e.status === "completed")
                      .map(renderExecutionCard)}
                  </View>
                )}

                {/* Cancelados */}
                {executions.filter((e) => e.status === "cancelled").length > 0 && (
                  <View className="mb-4">
                    <Text className="text-sm font-medium text-foreground mb-3">
                      Cancelados
                    </Text>
                    {executions
                      .filter((e) => e.status === "cancelled")
                      .map(renderExecutionCard)}
                  </View>
                )}
              </>
            )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
