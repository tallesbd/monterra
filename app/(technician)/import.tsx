import { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";

type ImportStatus = "idle" | "uploading" | "validating" | "importing" | "success" | "error";

interface ImportResult {
  total: number;
  valid?: number;
  invalid?: number;
  success?: number;
  errors?: number;
  duration_ms: number;
  invalidRecords?: Array<{
    line: number;
    errors: Array<{ field: string; message: string }>;
  }>;
  errorCSV?: string | null;
}

export default function ImportScreen() {
  const colors = useColors();
  const [status, setStatus] = useState<ImportStatus>("idle");
  const [fileName, setFileName] = useState<string>("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [csvContent, setCsvContent] = useState<string>("");

  const previewMutation = trpc.import.previewTickets.useMutation();
  const importMutation = trpc.import.importTickets.useMutation();
  const templateQuery = trpc.import.getTemplate.useQuery(undefined, { enabled: false });

  // Download template
  const handleDownloadTemplate = async () => {
    try {
      const result = await templateQuery.refetch();
      if (!result.data) throw new Error("Template não disponível");
      const template = result.data;
      
      // Salvar template no dispositivo
      const fileUri = `${FileSystem.documentDirectory}${template.filename}`;
      await FileSystem.writeAsStringAsync(fileUri, template.content);
      
      Alert.alert(
        "Template Baixado",
        `Arquivo salvo em: ${fileUri}\n\nVocê pode abrir este arquivo no Excel ou Google Sheets para preencher seus dados.`,
        [{ text: "OK" }]
      );
    } catch (error: any) {
      Alert.alert("Erro", `Não foi possível baixar o template: ${error.message}`);
    }
  };

  // Selecionar arquivo
  const handleSelectFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["text/csv", "text/comma-separated-values", "application/vnd.ms-excel"],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setFileName(file.name);
      setStatus("uploading");

      // Ler conteúdo do arquivo
      const content = await FileSystem.readAsStringAsync(file.uri);
      setCsvContent(content);

      // Validar automaticamente
      setStatus("validating");
      const previewResult = await previewMutation.mutateAsync({ csvContent: content });
      
      setResult(previewResult);
      setStatus("idle");

      if (previewResult.invalid > 0) {
        Alert.alert(
          "Validação Concluída",
          `${previewResult.valid} registros válidos\n${previewResult.invalid} registros com erros\n\nRevise os erros antes de importar.`,
          [{ text: "OK" }]
        );
      } else {
        Alert.alert(
          "Validação Concluída",
          `Todos os ${previewResult.valid} registros estão válidos!\n\nClique em "Importar" para salvar no banco de dados.`,
          [{ text: "OK" }]
        );
      }
    } catch (error: any) {
      setStatus("error");
      Alert.alert("Erro", `Não foi possível ler o arquivo: ${error.message}`);
    }
  };

  // Importar dados
  const handleImport = async () => {
    if (!csvContent) {
      Alert.alert("Erro", "Nenhum arquivo selecionado");
      return;
    }

    Alert.alert(
      "Confirmar Importação",
      `Deseja importar ${result?.valid || 0} tickets?\n\nEsta ação não pode ser desfeita.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Importar",
          onPress: async () => {
            try {
              setStatus("importing");
              const importResult = await importMutation.mutateAsync({
                csvContent,
                dryRun: false,
              });

              setResult(importResult);
              setStatus("success");

              Alert.alert(
                "Importação Concluída",
                `${importResult.success} tickets importados com sucesso!\n\nTempo: ${(importResult.duration_ms / 1000).toFixed(2)}s`,
                [
                  {
                    text: "OK",
                    onPress: () => {
                      // Reset
                      setFileName("");
                      setCsvContent("");
                      setResult(null);
                      setStatus("idle");
                    },
                  },
                ]
              );
            } catch (error: any) {
              setStatus("error");
              Alert.alert("Erro", `Falha na importação: ${error.message}`);
            }
          },
        },
      ]
    );
  };

  // Download relatório de erros
  const handleDownloadErrors = async () => {
    if (!result?.errorCSV) return;

    try {
      const fileUri = `${FileSystem.documentDirectory}erros_importacao_${Date.now()}.csv`;
      await FileSystem.writeAsStringAsync(fileUri, result.errorCSV);

      Alert.alert(
        "Relatório de Erros",
        `Arquivo salvo em: ${fileUri}\n\nAbra este arquivo para ver os erros detalhados.`,
        [{ text: "OK" }]
      );
    } catch (error: any) {
      Alert.alert("Erro", `Não foi possível salvar o relatório: ${error.message}`);
    }
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-8">
          <Text className="text-3xl font-bold text-foreground mb-2">Importar Dados</Text>
          <Text className="text-base text-muted">
            Importe tickets em massa a partir de um arquivo CSV
          </Text>
        </View>

        {/* Download Template */}
        <View className="bg-surface rounded-2xl p-6 mb-6 border border-border">
          <View className="flex-row items-center mb-4">
            <MaterialIcons name="download" size={24} color={colors.primary} />
            <Text className="text-lg font-semibold text-foreground ml-3">
              1. Baixar Template
            </Text>
          </View>
          <Text className="text-sm text-muted mb-4">
            Baixe o template CSV com exemplos e instruções para preencher seus dados
          </Text>
          <TouchableOpacity
            onPress={handleDownloadTemplate}
            className="bg-primary py-3 rounded-xl"
            style={{ opacity: status === "uploading" || status === "importing" ? 0.5 : 1 }}
            disabled={status === "uploading" || status === "importing"}
          >
            <Text className="text-background text-center font-semibold">
              Baixar Template CSV
            </Text>
          </TouchableOpacity>
        </View>

        {/* Upload File */}
        <View className="bg-surface rounded-2xl p-6 mb-6 border border-border">
          <View className="flex-row items-center mb-4">
            <MaterialIcons name="upload-file" size={24} color={colors.primary} />
            <Text className="text-lg font-semibold text-foreground ml-3">
              2. Selecionar Arquivo
            </Text>
          </View>
          <Text className="text-sm text-muted mb-4">
            Selecione o arquivo CSV preenchido com seus dados
          </Text>

          {/* Drag and Drop Area */}
          <TouchableOpacity
            onPress={handleSelectFile}
            className="border-2 border-dashed border-border rounded-xl p-8 items-center justify-center mb-4"
            style={{
              borderColor: status === "validating" ? colors.primary : colors.border,
              backgroundColor: status === "validating" ? `${colors.primary}10` : "transparent",
            }}
            disabled={status === "uploading" || status === "importing"}
          >
            {status === "uploading" || status === "validating" ? (
              <>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text className="text-muted mt-4">
                  {status === "uploading" ? "Carregando arquivo..." : "Validando dados..."}
                </Text>
              </>
            ) : (
              <>
                <MaterialIcons name="cloud-upload" size={48} color={colors.muted} />
                <Text className="text-foreground font-semibold mt-4">
                  {fileName || "Clique para selecionar arquivo"}
                </Text>
                <Text className="text-muted text-sm mt-2">Formatos: CSV</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Results */}
        {result && status !== "uploading" && status !== "validating" && (
          <View className="bg-surface rounded-2xl p-6 mb-6 border border-border">
            <View className="flex-row items-center mb-4">
              <MaterialIcons
                name={result.invalid && result.invalid > 0 ? "warning" : "check-circle"}
                size={24}
                color={result.invalid && result.invalid > 0 ? colors.warning : colors.success}
              />
              <Text className="text-lg font-semibold text-foreground ml-3">
                Resultado da Validação
              </Text>
            </View>

            {/* Stats */}
            <View className="space-y-3">
              <View className="flex-row justify-between items-center py-2">
                <Text className="text-muted">Total de registros:</Text>
                <Text className="text-foreground font-semibold">{result.total}</Text>
              </View>

              {result.valid !== undefined && (
                <View className="flex-row justify-between items-center py-2">
                  <Text className="text-success">✓ Registros válidos:</Text>
                  <Text className="text-success font-semibold">{result.valid}</Text>
                </View>
              )}

              {result.invalid !== undefined && result.invalid > 0 && (
                <View className="flex-row justify-between items-center py-2">
                  <Text className="text-error">✗ Registros com erros:</Text>
                  <Text className="text-error font-semibold">{result.invalid}</Text>
                </View>
              )}

              {result.success !== undefined && (
                <View className="flex-row justify-between items-center py-2">
                  <Text className="text-success">✓ Importados com sucesso:</Text>
                  <Text className="text-success font-semibold">{result.success}</Text>
                </View>
              )}

              <View className="flex-row justify-between items-center py-2">
                <Text className="text-muted">Tempo de processamento:</Text>
                <Text className="text-foreground font-semibold">
                  {(result.duration_ms / 1000).toFixed(2)}s
                </Text>
              </View>
            </View>

            {/* Download Errors */}
            {result.errorCSV && (
              <TouchableOpacity
                onPress={handleDownloadErrors}
                className="bg-error py-3 rounded-xl mt-4"
              >
                <Text className="text-white text-center font-semibold">
                  Baixar Relatório de Erros
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Import Button */}
        {result && result.valid && result.valid > 0 && status !== "success" && (
          <View className="bg-surface rounded-2xl p-6 mb-6 border border-border">
            <View className="flex-row items-center mb-4">
              <MaterialIcons name="save" size={24} color={colors.primary} />
              <Text className="text-lg font-semibold text-foreground ml-3">
                3. Importar para o Banco
              </Text>
            </View>
            <Text className="text-sm text-muted mb-4">
              Clique para salvar os {result.valid} registros válidos no banco de dados
            </Text>
            <TouchableOpacity
              onPress={handleImport}
              className="bg-primary py-4 rounded-xl"
              style={{ opacity: status === "importing" ? 0.5 : 1 }}
              disabled={status === "importing"}
            >
              {status === "importing" ? (
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator size="small" color="white" />
                  <Text className="text-background text-center font-semibold ml-3">
                    Importando...
                  </Text>
                </View>
              ) : (
                <Text className="text-background text-center font-semibold">
                  Importar {result.valid} Tickets
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Success Message */}
        {status === "success" && (
          <View className="bg-success/10 rounded-2xl p-6 mb-6 border border-success">
            <View className="flex-row items-center mb-2">
              <MaterialIcons name="check-circle" size={32} color={colors.success} />
              <Text className="text-xl font-bold text-success ml-3">
                Importação Concluída!
              </Text>
            </View>
            <Text className="text-muted mt-2">
              Os tickets foram importados com sucesso e já estão disponíveis no sistema.
            </Text>
          </View>
        )}

        {/* Help */}
        <View className="bg-surface rounded-2xl p-6 mb-6 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">💡 Dicas</Text>
          <Text className="text-sm text-muted mb-2">
            • Teste com poucos registros primeiro (5-10 linhas)
          </Text>
          <Text className="text-sm text-muted mb-2">
            • Verifique se todos os campos obrigatórios estão preenchidos
          </Text>
          <Text className="text-sm text-muted mb-2">
            • Use o template fornecido para garantir o formato correto
          </Text>
          <Text className="text-sm text-muted">
            • Em caso de erros, baixe o relatório para ver detalhes
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
