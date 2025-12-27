import { ScrollView, Text, View, TouchableOpacity, Platform, Alert, ActivityIndicator } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { 
  reportGenerator, 
  ReportConfig, 
  PathologyReportData, 
  AsBuiltReportData, 
  MaintenanceReportData 
} from "@/lib/report-generator";

// Tipos
type ReportType = "pathology" | "asbuilt" | "maintenance" | "consolidated";

interface ReportOption {
  id: ReportType;
  title: string;
  description: string;
  icon: IconSymbolName;
  color: string;
}

// Configurações
const REPORT_OPTIONS: ReportOption[] = [
  {
    id: "pathology",
    title: "Relatório de Patologias",
    description: "Vícios construtivos, análises técnicas e evidências fotográficas",
    icon: "exclamationmark.triangle.fill",
    color: "error",
  },
  {
    id: "asbuilt",
    title: "Relatório As-Built",
    description: "Registros de alterações, documentação técnica e aprovações",
    icon: "doc.badge.plus",
    color: "success",
  },
  {
    id: "maintenance",
    title: "Relatório de Manutenções",
    description: "Cronograma, estatísticas e histórico de intervenções",
    icon: "wrench.and.screwdriver.fill",
    color: "primary",
  },
  {
    id: "consolidated",
    title: "Relatório Consolidado",
    description: "Visão geral completa do empreendimento",
    icon: "doc.text.fill",
    color: "accent",
  },
];

// Dados de demonstração
const DEMO_PATHOLOGIES: PathologyReportData[] = [
  {
    id: "PTH-001",
    title: "Fissura em viga de concreto - Varanda",
    description: "Fissura horizontal identificada na viga de concreto da varanda. A fissura apresenta aproximadamente 2mm de abertura e 1,5m de extensão.",
    location: "Apt 1502 - Varanda - Viga V12",
    category: "Estrutural",
    severity: "moderate",
    status: "under_analysis",
    isWarranty: true,
    reportedAt: "18 Dez 2025",
    reportedBy: "João Silva",
    photos: [
      { url: "https://via.placeholder.com/300", timestamp: "18 Dez, 10:32", hash: "A1B2C3D4" },
      { url: "https://via.placeholder.com/300", timestamp: "18 Dez, 10:35", hash: "E5F6G7H8" },
    ],
    technicalAnalysis: "Fissura aparenta ser de retração do concreto, sem comprometimento estrutural imediato.",
    recommendedAction: "Monitorar evolução por 30 dias e aplicar selante flexível.",
    timeline: [
      { title: "Patologia reportada", description: "Identificada durante vistoria", timestamp: "18 Dez, 10:30", user: "João Silva" },
      { title: "Análise técnica", description: "Parecer preliminar emitido", timestamp: "20 Dez, 14:30", user: "Eng. Carlos Mendes" },
    ],
  },
  {
    id: "PTH-002",
    title: "Infiltração no teto do banheiro",
    description: "Manchas de umidade no teto do banheiro social, possivelmente originada do apartamento superior.",
    location: "Apt 1502 - Banheiro Social",
    category: "Hidráulica",
    severity: "severe",
    status: "in_repair",
    isWarranty: true,
    reportedAt: "15 Dez 2025",
    reportedBy: "Maria Santos",
    photos: [
      { url: "https://via.placeholder.com/300", timestamp: "15 Dez, 09:15", hash: "I9J0K1L2" },
    ],
    technicalAnalysis: "Vazamento identificado na tubulação de esgoto do apartamento 1602.",
    recommendedAction: "Substituir trecho da tubulação e refazer impermeabilização.",
    timeline: [
      { title: "Patologia reportada", description: "Morador reportou manchas", timestamp: "15 Dez, 09:00", user: "Maria Santos" },
      { title: "Reparo iniciado", description: "Equipe hidráulica mobilizada", timestamp: "22 Dez, 08:00", user: "HidroTech" },
    ],
  },
];

const DEMO_ASBUILTS: AsBuiltReportData[] = [
  {
    id: "ASB-001",
    title: "Instalação de ponto de água - Cozinha",
    description: "Instalação de novo ponto de água fria para purificador na cozinha.",
    property: "Edifício Grand Palais",
    unit: "Apt 1502",
    location: "Cozinha - Parede Norte",
    category: "Hidráulica",
    status: "approved",
    createdAt: "10 Dez 2025",
    createdBy: "João Silva",
    photos: [
      { url: "https://via.placeholder.com/300", timestamp: "10 Dez, 14:20", hash: "M3N4O5P6" },
      { url: "https://via.placeholder.com/300", timestamp: "10 Dez, 16:45", hash: "Q7R8S9T0" },
    ],
    materials: "Tubo PPR 25mm, Conexões PPR, Registro de gaveta 3/4",
    notes: "Instalação conforme projeto hidráulico. Teste de pressão realizado com sucesso.",
    approvedBy: "Eng. Carlos Mendes",
    approvedAt: "12 Dez 2025",
  },
];

const DEMO_MAINTENANCES: MaintenanceReportData[] = [
  {
    id: "MNT-001",
    title: "Limpeza de caixa d'água",
    description: "Limpeza e desinfecção semestral da caixa d'água do edifício",
    property: "Edifício Grand Palais",
    location: "Cobertura - Reservatório Superior",
    type: "preventive",
    status: "scheduled",
    scheduledDate: "28 Dez 2025",
    assignedTo: "HidroTech Serviços",
    duration: "4 horas",
  },
  {
    id: "MNT-002",
    title: "Manutenção de elevadores",
    description: "Manutenção mensal preventiva dos elevadores sociais e de serviço",
    property: "Edifício Grand Palais",
    location: "Casa de Máquinas",
    type: "preventive",
    status: "completed",
    scheduledDate: "20 Dez 2025",
    completedDate: "20 Dez 2025",
    assignedTo: "Atlas Elevadores",
    duration: "6 horas",
    notes: "Substituição de cabos de aço do elevador social 1.",
  },
  {
    id: "MNT-003",
    title: "Reparo de infiltração",
    description: "Correção de infiltração identificada no banheiro social",
    property: "Edifício Grand Palais",
    location: "Apt 1502 - Banheiro Social",
    type: "corrective",
    status: "in_progress",
    scheduledDate: "22 Dez 2025",
    assignedTo: "João Silva",
    duration: "3 horas",
    linkedPathology: "PTH-002",
  },
];

export default function ReportsScreen() {
  const colors = useColors();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportType | null>(null);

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

  const getReportConfig = (): ReportConfig => ({
    title: "Manual Deluxe SaaS",
    subtitle: "Sistema de Gestão de Edifícios de Luxo",
    property: "Edifício Grand Palais",
    dateRange: { start: "01 Dez 2025", end: "25 Dez 2025" },
    generatedBy: "João Silva - Técnico AT",
    generatedAt: new Date().toLocaleString("pt-BR"),
  });

  const generateReport = async (type: ReportType) => {
    handleHaptic();
    setSelectedReport(type);
    setIsGenerating(true);

    try {
      const config = getReportConfig();
      let fileUri: string;

      switch (type) {
        case "pathology":
          fileUri = await reportGenerator.generatePathologyReport(config, DEMO_PATHOLOGIES);
          break;
        case "asbuilt":
          fileUri = await reportGenerator.generateAsBuiltReport(config, DEMO_ASBUILTS);
          break;
        case "maintenance":
          fileUri = await reportGenerator.generateMaintenanceReport(config, DEMO_MAINTENANCES);
          break;
        case "consolidated":
          // Para o consolidado, geramos o de manutenção como exemplo
          fileUri = await reportGenerator.generateMaintenanceReport(config, DEMO_MAINTENANCES);
          break;
        default:
          throw new Error("Tipo de relatório inválido");
      }

      // Compartilhar o relatório
      await reportGenerator.shareReport(fileUri);

      Alert.alert(
        "Relatório Gerado",
        "O relatório foi gerado com sucesso e está pronto para compartilhamento.",
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
      Alert.alert(
        "Erro",
        "Não foi possível gerar o relatório. Tente novamente.",
        [{ text: "OK" }]
      );
    } finally {
      setIsGenerating(false);
      setSelectedReport(null);
    }
  };

  const renderReportOption = (option: ReportOption) => {
    const isLoading = isGenerating && selectedReport === option.id;

    return (
      <TouchableOpacity
        key={option.id}
        className="bg-surface rounded-xl p-4 border border-border mb-3"
        activeOpacity={0.7}
        disabled={isGenerating}
        onPress={() => generateReport(option.id)}
      >
        <View className="flex-row items-center">
          <View
            className="w-12 h-12 rounded-xl items-center justify-center mr-4"
            style={{ backgroundColor: `${getColorValue(option.color)}20` }}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={getColorValue(option.color)} />
            ) : (
              <IconSymbol name={option.icon} size={24} color={getColorValue(option.color)} />
            )}
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">{option.title}</Text>
            <Text className="text-xs text-muted mt-1">{option.description}</Text>
          </View>
          <IconSymbol name="chevron.right" size={16} color={colors.muted} />
        </View>
      </TouchableOpacity>
    );
  };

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
          <Text className="text-lg font-semibold text-foreground">Relatórios Gerenciais</Text>
          <Text className="text-xs text-muted">Gerar e exportar relatórios em PDF</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* Info Card */}
        <View className="bg-primary/10 rounded-xl p-4 border border-primary/20 mb-6">
          <View className="flex-row items-center mb-2">
            <IconSymbol name="doc.text.fill" size={20} color={colors.primary} />
            <Text className="text-sm font-medium text-primary ml-2">Sobre os Relatórios</Text>
          </View>
          <Text className="text-xs text-muted">
            Os relatórios são gerados em formato HTML otimizado para impressão e compartilhamento. 
            Incluem fotos, metadados de integridade e histórico completo de eventos.
          </Text>
        </View>

        {/* Report Options */}
        <Text className="text-sm font-medium text-foreground mb-3">Selecione o Tipo de Relatório</Text>
        {REPORT_OPTIONS.map(renderReportOption)}

        {/* Recent Reports */}
        <View className="mt-6">
          <Text className="text-sm font-medium text-foreground mb-3">Relatórios Recentes</Text>
          <View className="bg-surface rounded-xl border border-border p-4">
            <View className="flex-row items-center mb-3 pb-3 border-b border-border">
              <View className="w-10 h-10 rounded-lg bg-error/10 items-center justify-center mr-3">
                <IconSymbol name="exclamationmark.triangle.fill" size={18} color={colors.error} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">Relatório de Patologias</Text>
                <Text className="text-xs text-muted">Gerado em 20 Dez 2025, 14:30</Text>
              </View>
              <TouchableOpacity
                className="px-3 py-1.5 bg-primary/10 rounded-full"
                onPress={() => {
                  handleHaptic();
                  generateReport("pathology");
                }}
              >
                <Text className="text-xs font-medium text-primary">Regenerar</Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center mb-3 pb-3 border-b border-border">
              <View className="w-10 h-10 rounded-lg bg-primary/10 items-center justify-center mr-3">
                <IconSymbol name="wrench.and.screwdriver.fill" size={18} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">Relatório de Manutenções</Text>
                <Text className="text-xs text-muted">Gerado em 18 Dez 2025, 09:15</Text>
              </View>
              <TouchableOpacity
                className="px-3 py-1.5 bg-primary/10 rounded-full"
                onPress={() => {
                  handleHaptic();
                  generateReport("maintenance");
                }}
              >
                <Text className="text-xs font-medium text-primary">Regenerar</Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-lg bg-success/10 items-center justify-center mr-3">
                <IconSymbol name="doc.badge.plus" size={18} color={colors.success} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">Relatório As-Built</Text>
                <Text className="text-xs text-muted">Gerado em 15 Dez 2025, 16:00</Text>
              </View>
              <TouchableOpacity
                className="px-3 py-1.5 bg-primary/10 rounded-full"
                onPress={() => {
                  handleHaptic();
                  generateReport("asbuilt");
                }}
              >
                <Text className="text-xs font-medium text-primary">Regenerar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Tips */}
        <View className="mt-6 bg-surface rounded-xl border border-border p-4">
          <Text className="text-sm font-medium text-foreground mb-2">Dicas</Text>
          <View className="flex-row items-start mb-2">
            <IconSymbol name="checkmark.circle.fill" size={14} color={colors.success} />
            <Text className="text-xs text-muted ml-2 flex-1">
              Os relatórios incluem hash de integridade para validação jurídica
            </Text>
          </View>
          <View className="flex-row items-start mb-2">
            <IconSymbol name="checkmark.circle.fill" size={14} color={colors.success} />
            <Text className="text-xs text-muted ml-2 flex-1">
              Fotos são incluídas com metadados de data, hora e localização
            </Text>
          </View>
          <View className="flex-row items-start">
            <IconSymbol name="checkmark.circle.fill" size={14} color={colors.success} />
            <Text className="text-xs text-muted ml-2 flex-1">
              Compartilhe diretamente por e-mail, WhatsApp ou salve no dispositivo
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
