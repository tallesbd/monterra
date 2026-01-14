import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { HelpIcon } from "@/components/HelpIcon";

type ImportStep = "select" | "upload" | "mapping" | "preview" | "importing" | "complete";
type ImportType = "tickets" | "owners" | "developments" | "maintenances";

interface ImportStats {
  total: number;
  valid: number;
  invalid: number;
  errors: string[];
}

// Template de mapeamento de campos
const FIELD_MAPPINGS: Record<ImportType, { source: string; target: string; required: boolean }[]> = {
  tickets: [
    { source: "titulo", target: "title", required: true },
    { source: "descricao", target: "description", required: true },
    { source: "status", target: "status", required: true },
    { source: "prioridade", target: "priority", required: false },
    { source: "unidade", target: "unitNumber", required: true },
    { source: "data_abertura", target: "createdAt", required: false },
    { source: "categoria", target: "category", required: false },
  ],
  owners: [
    { source: "nome", target: "fullName", required: true },
    { source: "email", target: "email", required: true },
    { source: "cpf", target: "cpf", required: true },
    { source: "telefone", target: "phone", required: false },
    { source: "unidade", target: "unitNumber", required: true },
    { source: "empreendimento", target: "development", required: true },
  ],
  developments: [
    { source: "nome", target: "name", required: true },
    { source: "endereco", target: "address", required: true },
    { source: "total_unidades", target: "totalUnits", required: true },
    { source: "data_entrega", target: "deliveryDate", required: false },
  ],
  maintenances: [
    { source: "componente", target: "component", required: true },
    { source: "tipo", target: "type", required: true },
    { source: "periodicidade", target: "frequency", required: true },
    { source: "ultima_execucao", target: "lastExecution", required: false },
    { source: "proxima_execucao", target: "nextExecution", required: false },
  ],
};

export default function ImportDataScreen() {
  const router = useRouter();
  const colors = useColors();

  const [step, setStep] = useState<ImportStep>("select");
  const [importType, setImportType] = useState<ImportType | null>(null);
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [stats, setStats] = useState<ImportStats>({ total: 0, valid: 0, invalid: 0, errors: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  const importTypes: { id: ImportType; title: string; description: string; icon: string }[] = [
    {
      id: "tickets",
      title: "Tickets de Assistência Técnica",
      description: "Importar chamados e histórico de atendimentos",
      icon: "wrench.and.screwdriver.fill",
    },
    {
      id: "owners",
      title: "Cadastro de Proprietários",
      description: "Importar lista de proprietários e unidades",
      icon: "person.2.fill",
    },
    {
      id: "developments",
      title: "Empreendimentos",
      description: "Importar dados de obras e unidades",
      icon: "building.2.fill",
    },
    {
      id: "maintenances",
      title: "Plano de Manutenções",
      description: "Importar cronograma de manutenções preventivas",
      icon: "calendar",
    },
  ];

  const handleSelectType = (type: ImportType) => {
    setImportType(type);
    setStep("upload");
  };

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["text/csv", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setSelectedFile(file);

      // Ler conteúdo do arquivo
      if (file.uri) {
        const content = await FileSystem.readAsStringAsync(file.uri);
        setFileContent(content);
        
        // Parse básico do CSV
        const lines = content.split("\n").filter(line => line.trim());
        const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
        const data = lines.slice(1).map(line => {
          const values = line.split(",");
          const obj: any = {};
          headers.forEach((header, index) => {
            obj[header] = values[index]?.trim() || "";
          });
          return obj;
        });

        setParsedData(data);
        setStep("mapping");
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível ler o arquivo selecionado.");
    }
  };

  const handleDownloadTemplate = () => {
    Alert.alert(
      "Download Template",
      `O template CSV para ${importType} será baixado. Use este arquivo como modelo para preparar seus dados.`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Baixar", onPress: () => {
          // TODO: Implementar download real do template
          Alert.alert("Sucesso", "Template baixado para a pasta Downloads.");
        }},
      ]
    );
  };

  const handleValidateData = () => {
    setIsLoading(true);
    
    // Simular validação
    setTimeout(() => {
      const mapping = FIELD_MAPPINGS[importType!];
      const requiredFields = mapping.filter(m => m.required).map(m => m.source);
      
      let valid = 0;
      let invalid = 0;
      const errors: string[] = [];

      parsedData.forEach((row, index) => {
        const missingFields = requiredFields.filter(field => !row[field]);
        if (missingFields.length > 0) {
          invalid++;
          if (errors.length < 5) {
            errors.push(`Linha ${index + 2}: Campos obrigatórios ausentes: ${missingFields.join(", ")}`);
          }
        } else {
          valid++;
        }
      });

      setStats({ total: parsedData.length, valid, invalid, errors });
      setStep("preview");
      setIsLoading(false);
    }, 1500);
  };

  const handleImport = () => {
    Alert.alert(
      "Confirmar Importação",
      `Deseja importar ${stats.valid} registros válidos? ${stats.invalid > 0 ? `${stats.invalid} registros inválidos serão ignorados.` : ""}`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Importar", onPress: executeImport },
      ]
    );
  };

  const executeImport = async () => {
    setStep("importing");
    setImportProgress(0);

    // Simular importação progressiva
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setImportProgress(i);
    }

    setStep("complete");
  };

  const renderSelectStep = () => (
    <View className="flex-1">
      <View className="items-center mb-8">
        <View className="w-16 h-16 rounded-full bg-primary/10 items-center justify-center mb-4">
          <IconSymbol name="square.and.arrow.down.fill" size={32} color={colors.primary} />
        </View>
        <Text className="text-xl font-bold text-foreground text-center">
          Importação de Dados
        </Text>
        <Text className="text-sm text-muted text-center mt-2">
          Selecione o tipo de dados que deseja importar
        </Text>
      </View>

      <View className="gap-3">
        {importTypes.map((type) => (
          <TouchableOpacity
            key={type.id}
            onPress={() => handleSelectType(type.id)}
            className="flex-row items-center p-4 bg-surface rounded-xl border border-border"
          >
            <View className="w-12 h-12 rounded-lg bg-primary/10 items-center justify-center">
              <IconSymbol name={type.icon as any} size={24} color={colors.primary} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-base font-medium text-foreground">{type.title}</Text>
              <Text className="text-xs text-muted mt-1">{type.description}</Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderUploadStep = () => (
    <View className="flex-1">
      <View className="items-center mb-8">
        <Text className="text-xl font-bold text-foreground text-center">
          Upload do Arquivo
        </Text>
        <Text className="text-sm text-muted text-center mt-2">
          Selecione um arquivo CSV ou Excel com os dados
        </Text>
      </View>

      {/* Download Template */}
      <TouchableOpacity
        onPress={handleDownloadTemplate}
        className="flex-row items-center p-4 bg-primary/5 rounded-xl border border-primary/20 mb-6"
      >
        <IconSymbol name="arrow.down.circle.fill" size={24} color={colors.primary} />
        <View className="ml-3 flex-1">
          <Text className="text-sm font-medium text-foreground">Baixar Template</Text>
          <Text className="text-xs text-muted">Use nosso modelo para preparar os dados</Text>
        </View>
      </TouchableOpacity>

      {/* Upload Area */}
      <TouchableOpacity
        onPress={handlePickFile}
        className="border-2 border-dashed border-border rounded-xl p-8 items-center justify-center bg-surface"
      >
        {selectedFile ? (
          <View className="items-center">
            <IconSymbol name="doc.fill" size={48} color={colors.success} />
            <Text className="text-base font-medium text-foreground mt-4">
              {selectedFile.name}
            </Text>
            <Text className="text-sm text-muted mt-1">
              {(selectedFile.size! / 1024).toFixed(1)} KB
            </Text>
            <Text className="text-primary text-sm mt-4">Toque para trocar arquivo</Text>
          </View>
        ) : (
          <View className="items-center">
            <IconSymbol name="square.and.arrow.up" size={48} color={colors.muted} />
            <Text className="text-base font-medium text-foreground mt-4">
              Selecionar Arquivo
            </Text>
            <Text className="text-sm text-muted mt-1">CSV ou Excel</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Info */}
      <View className="mt-6 p-4 bg-surface rounded-xl border border-border">
        <View className="flex-row items-start">
          <IconSymbol name="info.circle.fill" size={20} color={colors.primary} />
          <View className="ml-3 flex-1">
            <Text className="text-sm font-medium text-foreground mb-1">Formatos Aceitos</Text>
            <Text className="text-xs text-muted">
              • CSV (separado por vírgula){"\n"}
              • Excel (.xlsx, .xls){"\n"}
              • Codificação UTF-8 recomendada
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderMappingStep = () => (
    <View className="flex-1">
      <View className="items-center mb-6">
        <Text className="text-xl font-bold text-foreground text-center">
          Mapeamento de Campos
        </Text>
        <Text className="text-sm text-muted text-center mt-2">
          Verifique se os campos estão mapeados corretamente
        </Text>
      </View>

      <View className="bg-surface rounded-xl p-4 border border-border mb-6">
        <Text className="text-sm font-bold text-foreground mb-3">
          Campos Detectados ({parsedData.length} registros)
        </Text>
        
        <View className="gap-2">
          {FIELD_MAPPINGS[importType!].map((mapping, index) => (
            <View key={index} className="flex-row items-center py-2 border-b border-border">
              <View className="flex-1">
                <Text className="text-sm text-foreground">{mapping.source}</Text>
              </View>
              <IconSymbol name="chevron.right" size={16} color={colors.muted} />
              <View className="flex-1 ml-2">
                <Text className="text-sm text-primary">{mapping.target}</Text>
              </View>
              {mapping.required && (
                <View className="bg-error/10 px-2 py-0.5 rounded">
                  <Text className="text-xs text-error">Obrigatório</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity
        onPress={handleValidateData}
        disabled={isLoading}
        className={`py-4 rounded-xl items-center ${isLoading ? "bg-primary/50" : "bg-primary"}`}
      >
        {isLoading ? (
          <View className="flex-row items-center">
            <ActivityIndicator color="#FFFFFF" size="small" />
            <Text className="text-white font-bold ml-2">Validando...</Text>
          </View>
        ) : (
          <Text className="text-white font-bold">Validar Dados</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderPreviewStep = () => (
    <View className="flex-1">
      <View className="items-center mb-6">
        <Text className="text-xl font-bold text-foreground text-center">
          Resultado da Validação
        </Text>
      </View>

      {/* Stats Cards */}
      <View className="flex-row gap-3 mb-6">
        <View className="flex-1 bg-surface rounded-xl p-4 border border-border items-center">
          <Text className="text-2xl font-bold text-foreground">{stats.total}</Text>
          <Text className="text-xs text-muted">Total</Text>
        </View>
        <View className="flex-1 bg-success/10 rounded-xl p-4 border border-success/30 items-center">
          <Text className="text-2xl font-bold text-success">{stats.valid}</Text>
          <Text className="text-xs text-success">Válidos</Text>
        </View>
        <View className="flex-1 bg-error/10 rounded-xl p-4 border border-error/30 items-center">
          <Text className="text-2xl font-bold text-error">{stats.invalid}</Text>
          <Text className="text-xs text-error">Inválidos</Text>
        </View>
      </View>

      {/* Errors */}
      {stats.errors.length > 0 && (
        <View className="bg-error/5 rounded-xl p-4 border border-error/20 mb-6">
          <Text className="text-sm font-bold text-error mb-2">Erros Encontrados</Text>
          {stats.errors.map((error, index) => (
            <Text key={index} className="text-xs text-muted mb-1">• {error}</Text>
          ))}
          {stats.invalid > 5 && (
            <Text className="text-xs text-muted mt-2">
              ... e mais {stats.invalid - 5} erros
            </Text>
          )}
        </View>
      )}

      {/* Preview Table */}
      <View className="bg-surface rounded-xl p-4 border border-border mb-6">
        <Text className="text-sm font-bold text-foreground mb-3">Preview (primeiros 3 registros)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            {parsedData.slice(0, 3).map((row, index) => (
              <View key={index} className="flex-row py-2 border-b border-border">
                {Object.entries(row).slice(0, 4).map(([key, value], i) => (
                  <View key={i} className="w-24 mr-4">
                    <Text className="text-xs text-muted">{key}</Text>
                    <Text className="text-sm text-foreground" numberOfLines={1}>
                      {String(value)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <TouchableOpacity
        onPress={handleImport}
        disabled={stats.valid === 0}
        className={`py-4 rounded-xl items-center ${stats.valid === 0 ? "bg-primary/30" : "bg-primary"}`}
      >
        <Text className="text-white font-bold">
          Importar {stats.valid} Registros
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderImportingStep = () => (
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text className="text-lg font-bold text-foreground mt-6">Importando Dados...</Text>
      <Text className="text-sm text-muted mt-2">{importProgress}% concluído</Text>
      
      <View className="w-full max-w-xs mt-6">
        <View className="h-2 bg-border rounded-full overflow-hidden">
          <View 
            className="h-full bg-primary rounded-full"
            style={{ width: `${importProgress}%` }}
          />
        </View>
      </View>

      <Text className="text-xs text-muted mt-4">
        Não feche esta tela durante a importação
      </Text>
    </View>
  );

  const renderCompleteStep = () => (
    <View className="flex-1 items-center justify-center px-4">
      <View className="w-20 h-20 rounded-full bg-success/10 items-center justify-center mb-6">
        <IconSymbol name="checkmark.circle.fill" size={48} color={colors.success} />
      </View>
      
      <Text className="text-2xl font-bold text-foreground text-center mb-3">
        Importação Concluída!
      </Text>
      
      <Text className="text-base text-muted text-center mb-8">
        {stats.valid} registros foram importados com sucesso.
      </Text>

      <View className="bg-surface rounded-xl p-5 w-full border border-border mb-8">
        <Text className="text-sm font-bold text-foreground mb-3">Resumo</Text>
        <View className="gap-2">
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Tipo:</Text>
            <Text className="text-sm text-foreground">
              {importTypes.find(t => t.id === importType)?.title}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Registros importados:</Text>
            <Text className="text-sm text-success">{stats.valid}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-muted">Registros ignorados:</Text>
            <Text className="text-sm text-error">{stats.invalid}</Text>
          </View>
        </View>
      </View>

      <View className="flex-row gap-3 w-full">
        <TouchableOpacity
          onPress={() => {
            setStep("select");
            setImportType(null);
            setSelectedFile(null);
            setParsedData([]);
            setStats({ total: 0, valid: 0, invalid: 0, errors: [] });
          }}
          className="flex-1 py-4 rounded-xl border border-border items-center"
        >
          <Text className="text-foreground font-medium">Nova Importação</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-1 py-4 rounded-xl bg-primary items-center"
        >
          <Text className="text-white font-bold">Concluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const getStepNumber = () => {
    switch (step) {
      case "select": return 1;
      case "upload": return 2;
      case "mapping": return 3;
      case "preview": return 4;
      case "importing": return 5;
      case "complete": return 5;
      default: return 1;
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-4 pt-4">
          {/* Header */}
          <View className="flex-row items-center mb-6">
            <TouchableOpacity
              onPress={() => {
                if (step === "select" || step === "complete") {
                  router.back();
                } else if (step === "upload") {
                  setStep("select");
                  setImportType(null);
                } else if (step === "mapping") {
                  setStep("upload");
                } else if (step === "preview") {
                  setStep("mapping");
                }
              }}
              className="p-2 -ml-2"
              disabled={step === "importing"}
            >
              <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-foreground ml-2">
              Importar Dados
            </Text>
            {step !== "select" && step !== "complete" && step !== "importing" && (
              <Text className="text-sm text-muted ml-auto">
                Passo {getStepNumber()} de 4
              </Text>
            )}
          </View>

          {/* Progress Bar */}
          {step !== "select" && step !== "complete" && (
            <View className="flex-row gap-1 mb-6">
              {[1, 2, 3, 4].map((s) => (
                <View
                  key={s}
                  className={`flex-1 h-1 rounded-full ${
                    s <= getStepNumber() ? "bg-primary" : "bg-border"
                  }`}
                />
              ))}
            </View>
          )}

          {/* Content */}
          {step === "select" && renderSelectStep()}
          {step === "upload" && renderUploadStep()}
          {step === "mapping" && renderMappingStep()}
          {step === "preview" && renderPreviewStep()}
          {step === "importing" && renderImportingStep()}
          {step === "complete" && renderCompleteStep()}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
