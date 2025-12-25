import AsyncStorage from "@react-native-async-storage/async-storage";

// Tipos
export type ChecklistItemType = "checkbox" | "text" | "number" | "photo" | "rating";

export interface ChecklistItemTemplate {
  id: string;
  order: number;
  type: ChecklistItemType;
  label: string;
  description?: string;
  required: boolean;
  options?: string[]; // Para itens de múltipla escolha
  minValue?: number; // Para itens numéricos
  maxValue?: number;
  unit?: string; // Para itens numéricos (ex: "mm", "°C")
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  description: string;
  category: "hidraulica" | "eletrica" | "estrutural" | "acabamento" | "climatizacao" | "geral";
  icon: string;
  color: string;
  items: ChecklistItemTemplate[];
  createdAt: string;
  updatedAt: string;
  isDefault: boolean;
}

export interface ChecklistItemResponse {
  itemId: string;
  value: boolean | string | number | null;
  photos?: string[];
  notes?: string;
  timestamp: string;
}

export interface ChecklistExecution {
  id: string;
  templateId: string;
  templateName: string;
  property: string;
  unit: string;
  location: string;
  executedBy: string;
  executedByRole: string;
  startedAt: string;
  completedAt?: string;
  status: "in_progress" | "completed" | "cancelled";
  responses: ChecklistItemResponse[];
  signature?: string;
  signatureTimestamp?: string;
  gpsLocation?: {
    latitude: number;
    longitude: number;
  };
  totalItems: number;
  completedItems: number;
  passedItems: number;
  failedItems: number;
  notes?: string;
}

// Categorias de checklist
export const CHECKLIST_CATEGORIES = {
  hidraulica: { label: "Hidráulica", icon: "drop.fill", color: "primary" },
  eletrica: { label: "Elétrica", icon: "bolt.fill", color: "warning" },
  estrutural: { label: "Estrutural", icon: "building.2.fill", color: "error" },
  acabamento: { label: "Acabamento", icon: "paintbrush.fill", color: "accent" },
  climatizacao: { label: "Climatização", icon: "thermometer.medium", color: "success" },
  geral: { label: "Geral", icon: "checklist", color: "muted" },
};

// Templates padrão
const DEFAULT_TEMPLATES: ChecklistTemplate[] = [
  {
    id: "tpl_hidraulica_001",
    name: "Vistoria Hidráulica Completa",
    description: "Checklist completo para inspeção de sistemas hidráulicos",
    category: "hidraulica",
    icon: "drop.fill",
    color: "primary",
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: [
      { id: "h1", order: 1, type: "checkbox", label: "Verificar pressão da água", description: "Testar torneiras e chuveiros", required: true },
      { id: "h2", order: 2, type: "checkbox", label: "Inspecionar vazamentos visíveis", description: "Verificar manchas e umidade", required: true },
      { id: "h3", order: 3, type: "number", label: "Pressão medida (bar)", required: false, minValue: 0, maxValue: 10, unit: "bar" },
      { id: "h4", order: 4, type: "photo", label: "Foto do registro geral", required: true },
      { id: "h5", order: 5, type: "checkbox", label: "Verificar funcionamento do aquecedor", required: false },
      { id: "h6", order: 6, type: "checkbox", label: "Testar descarga dos vasos sanitários", required: true },
      { id: "h7", order: 7, type: "checkbox", label: "Verificar sifões e ralos", required: true },
      { id: "h8", order: 8, type: "text", label: "Observações", required: false },
    ],
  },
  {
    id: "tpl_eletrica_001",
    name: "Vistoria Elétrica Básica",
    description: "Checklist para inspeção de instalações elétricas",
    category: "eletrica",
    icon: "bolt.fill",
    color: "warning",
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: [
      { id: "e1", order: 1, type: "checkbox", label: "Verificar quadro de distribuição", description: "Conferir disjuntores e identificação", required: true },
      { id: "e2", order: 2, type: "checkbox", label: "Testar tomadas", description: "Verificar polaridade e aterramento", required: true },
      { id: "e3", order: 3, type: "checkbox", label: "Testar interruptores e iluminação", required: true },
      { id: "e4", order: 4, type: "photo", label: "Foto do quadro elétrico", required: true },
      { id: "e5", order: 5, type: "number", label: "Tensão medida (V)", required: false, minValue: 100, maxValue: 250, unit: "V" },
      { id: "e6", order: 6, type: "checkbox", label: "Verificar aterramento", required: true },
      { id: "e7", order: 7, type: "text", label: "Observações", required: false },
    ],
  },
  {
    id: "tpl_estrutural_001",
    name: "Inspeção Estrutural",
    description: "Checklist para verificação de elementos estruturais",
    category: "estrutural",
    icon: "building.2.fill",
    color: "error",
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: [
      { id: "s1", order: 1, type: "checkbox", label: "Verificar fissuras em paredes", description: "Identificar trincas e rachaduras", required: true },
      { id: "s2", order: 2, type: "checkbox", label: "Inspecionar lajes e tetos", required: true },
      { id: "s3", order: 3, type: "checkbox", label: "Verificar pilares visíveis", required: false },
      { id: "s4", order: 4, type: "photo", label: "Foto de fissuras (se houver)", required: false },
      { id: "s5", order: 5, type: "number", label: "Abertura da fissura (mm)", required: false, minValue: 0, maxValue: 50, unit: "mm" },
      { id: "s6", order: 6, type: "checkbox", label: "Verificar infiltrações", required: true },
      { id: "s7", order: 7, type: "rating", label: "Condição geral", description: "1 = Crítico, 5 = Excelente", required: true },
      { id: "s8", order: 8, type: "text", label: "Observações", required: false },
    ],
  },
  {
    id: "tpl_acabamento_001",
    name: "Vistoria de Acabamentos",
    description: "Checklist para inspeção de acabamentos e revestimentos",
    category: "acabamento",
    icon: "paintbrush.fill",
    color: "accent",
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: [
      { id: "a1", order: 1, type: "checkbox", label: "Verificar pintura", description: "Manchas, bolhas, descascamento", required: true },
      { id: "a2", order: 2, type: "checkbox", label: "Inspecionar pisos", description: "Trincas, peças soltas, rejunte", required: true },
      { id: "a3", order: 3, type: "checkbox", label: "Verificar revestimentos de parede", required: true },
      { id: "a4", order: 4, type: "checkbox", label: "Inspecionar esquadrias", description: "Portas e janelas", required: true },
      { id: "a5", order: 5, type: "checkbox", label: "Verificar bancadas e louças", required: true },
      { id: "a6", order: 6, type: "photo", label: "Foto de defeitos (se houver)", required: false },
      { id: "a7", order: 7, type: "rating", label: "Qualidade geral", description: "1 = Ruim, 5 = Excelente", required: true },
      { id: "a8", order: 8, type: "text", label: "Observações", required: false },
    ],
  },
  {
    id: "tpl_climatizacao_001",
    name: "Vistoria de Climatização",
    description: "Checklist para inspeção de sistemas de ar condicionado",
    category: "climatizacao",
    icon: "thermometer.medium",
    color: "success",
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: [
      { id: "c1", order: 1, type: "checkbox", label: "Verificar funcionamento do equipamento", required: true },
      { id: "c2", order: 2, type: "checkbox", label: "Inspecionar filtros", description: "Limpeza e estado", required: true },
      { id: "c3", order: 3, type: "number", label: "Temperatura ambiente (°C)", required: false, minValue: 10, maxValue: 40, unit: "°C" },
      { id: "c4", order: 4, type: "number", label: "Temperatura de saída (°C)", required: false, minValue: 10, maxValue: 40, unit: "°C" },
      { id: "c5", order: 5, type: "checkbox", label: "Verificar dreno de condensado", required: true },
      { id: "c6", order: 6, type: "checkbox", label: "Inspecionar unidade externa", required: false },
      { id: "c7", order: 7, type: "photo", label: "Foto do equipamento", required: true },
      { id: "c8", order: 8, type: "text", label: "Observações", required: false },
    ],
  },
];

const TEMPLATES_STORAGE_KEY = "@manualluxo/checklist_templates";
const EXECUTIONS_STORAGE_KEY = "@manualluxo/checklist_executions";

/**
 * Serviço de gerenciamento de checklists
 */
export class ChecklistService {
  private static instance: ChecklistService;
  private templates: ChecklistTemplate[] = [];
  private executions: ChecklistExecution[] = [];

  private constructor() {}

  static getInstance(): ChecklistService {
    if (!ChecklistService.instance) {
      ChecklistService.instance = new ChecklistService();
    }
    return ChecklistService.instance;
  }

  /**
   * Inicializa o serviço carregando dados do storage
   */
  async initialize(): Promise<void> {
    await this.loadTemplates();
    await this.loadExecutions();
  }

  // ==================== TEMPLATES ====================

  /**
   * Carrega templates do storage
   */
  async loadTemplates(): Promise<ChecklistTemplate[]> {
    try {
      const stored = await AsyncStorage.getItem(TEMPLATES_STORAGE_KEY);
      if (stored) {
        this.templates = JSON.parse(stored);
      } else {
        // Inicializar com templates padrão
        this.templates = [...DEFAULT_TEMPLATES];
        await this.saveTemplates();
      }
    } catch (error) {
      console.error("Erro ao carregar templates:", error);
      this.templates = [...DEFAULT_TEMPLATES];
    }
    return this.templates;
  }

  /**
   * Salva templates no storage
   */
  private async saveTemplates(): Promise<void> {
    try {
      await AsyncStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(this.templates));
    } catch (error) {
      console.error("Erro ao salvar templates:", error);
    }
  }

  /**
   * Obtém todos os templates
   */
  getTemplates(): ChecklistTemplate[] {
    return [...this.templates];
  }

  /**
   * Obtém um template por ID
   */
  getTemplateById(id: string): ChecklistTemplate | undefined {
    return this.templates.find((t) => t.id === id);
  }

  /**
   * Obtém templates por categoria
   */
  getTemplatesByCategory(category: ChecklistTemplate["category"]): ChecklistTemplate[] {
    return this.templates.filter((t) => t.category === category);
  }

  /**
   * Cria um novo template
   */
  async createTemplate(template: Omit<ChecklistTemplate, "id" | "createdAt" | "updatedAt" | "isDefault">): Promise<ChecklistTemplate> {
    const newTemplate: ChecklistTemplate = {
      ...template,
      id: `tpl_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDefault: false,
    };

    this.templates.push(newTemplate);
    await this.saveTemplates();
    return newTemplate;
  }

  /**
   * Atualiza um template existente
   */
  async updateTemplate(id: string, updates: Partial<ChecklistTemplate>): Promise<ChecklistTemplate | null> {
    const index = this.templates.findIndex((t) => t.id === id);
    if (index === -1) return null;

    // Não permitir edição de templates padrão
    if (this.templates[index].isDefault) {
      throw new Error("Templates padrão não podem ser editados");
    }

    this.templates[index] = {
      ...this.templates[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await this.saveTemplates();
    return this.templates[index];
  }

  /**
   * Remove um template
   */
  async deleteTemplate(id: string): Promise<boolean> {
    const template = this.templates.find((t) => t.id === id);
    if (!template) return false;

    // Não permitir remoção de templates padrão
    if (template.isDefault) {
      throw new Error("Templates padrão não podem ser removidos");
    }

    this.templates = this.templates.filter((t) => t.id !== id);
    await this.saveTemplates();
    return true;
  }

  /**
   * Duplica um template
   */
  async duplicateTemplate(id: string, newName: string): Promise<ChecklistTemplate | null> {
    const template = this.templates.find((t) => t.id === id);
    if (!template) return null;

    const duplicated: ChecklistTemplate = {
      ...template,
      id: `tpl_${Date.now()}`,
      name: newName,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: template.items.map((item) => ({
        ...item,
        id: `${item.id}_copy_${Date.now()}`,
      })),
    };

    this.templates.push(duplicated);
    await this.saveTemplates();
    return duplicated;
  }

  // ==================== EXECUÇÕES ====================

  /**
   * Carrega execuções do storage
   */
  async loadExecutions(): Promise<ChecklistExecution[]> {
    try {
      const stored = await AsyncStorage.getItem(EXECUTIONS_STORAGE_KEY);
      if (stored) {
        this.executions = JSON.parse(stored);
      }
    } catch (error) {
      console.error("Erro ao carregar execuções:", error);
    }
    return this.executions;
  }

  /**
   * Salva execuções no storage
   */
  private async saveExecutions(): Promise<void> {
    try {
      await AsyncStorage.setItem(EXECUTIONS_STORAGE_KEY, JSON.stringify(this.executions));
    } catch (error) {
      console.error("Erro ao salvar execuções:", error);
    }
  }

  /**
   * Obtém todas as execuções
   */
  getExecutions(): ChecklistExecution[] {
    return [...this.executions].sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );
  }

  /**
   * Obtém uma execução por ID
   */
  getExecutionById(id: string): ChecklistExecution | undefined {
    return this.executions.find((e) => e.id === id);
  }

  /**
   * Obtém execuções por status
   */
  getExecutionsByStatus(status: ChecklistExecution["status"]): ChecklistExecution[] {
    return this.executions.filter((e) => e.status === status);
  }

  /**
   * Inicia uma nova execução de checklist
   */
  async startExecution(
    templateId: string,
    property: string,
    unit: string,
    location: string,
    executedBy: string,
    executedByRole: string,
    gpsLocation?: { latitude: number; longitude: number }
  ): Promise<ChecklistExecution | null> {
    const template = this.getTemplateById(templateId);
    if (!template) return null;

    const execution: ChecklistExecution = {
      id: `exec_${Date.now()}`,
      templateId,
      templateName: template.name,
      property,
      unit,
      location,
      executedBy,
      executedByRole,
      startedAt: new Date().toISOString(),
      status: "in_progress",
      responses: [],
      gpsLocation,
      totalItems: template.items.length,
      completedItems: 0,
      passedItems: 0,
      failedItems: 0,
    };

    this.executions.push(execution);
    await this.saveExecutions();
    return execution;
  }

  /**
   * Atualiza uma resposta de item
   */
  async updateItemResponse(
    executionId: string,
    itemId: string,
    value: boolean | string | number | null,
    photos?: string[],
    notes?: string
  ): Promise<ChecklistExecution | null> {
    const execution = this.executions.find((e) => e.id === executionId);
    if (!execution || execution.status !== "in_progress") return null;

    const existingIndex = execution.responses.findIndex((r) => r.itemId === itemId);
    const response: ChecklistItemResponse = {
      itemId,
      value,
      photos,
      notes,
      timestamp: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      execution.responses[existingIndex] = response;
    } else {
      execution.responses.push(response);
    }

    // Atualizar contadores
    execution.completedItems = execution.responses.filter((r) => r.value !== null).length;
    execution.passedItems = execution.responses.filter((r) => r.value === true).length;
    execution.failedItems = execution.responses.filter((r) => r.value === false).length;

    await this.saveExecutions();
    return execution;
  }

  /**
   * Finaliza uma execução com assinatura
   */
  async completeExecution(
    executionId: string,
    signature: string,
    notes?: string
  ): Promise<ChecklistExecution | null> {
    const execution = this.executions.find((e) => e.id === executionId);
    if (!execution || execution.status !== "in_progress") return null;

    execution.status = "completed";
    execution.completedAt = new Date().toISOString();
    execution.signature = signature;
    execution.signatureTimestamp = new Date().toISOString();
    execution.notes = notes;

    await this.saveExecutions();
    return execution;
  }

  /**
   * Cancela uma execução
   */
  async cancelExecution(executionId: string): Promise<boolean> {
    const execution = this.executions.find((e) => e.id === executionId);
    if (!execution || execution.status !== "in_progress") return false;

    execution.status = "cancelled";
    await this.saveExecutions();
    return true;
  }

  /**
   * Remove uma execução
   */
  async deleteExecution(executionId: string): Promise<boolean> {
    const index = this.executions.findIndex((e) => e.id === executionId);
    if (index === -1) return false;

    this.executions.splice(index, 1);
    await this.saveExecutions();
    return true;
  }

  /**
   * Obtém estatísticas das execuções
   */
  getStatistics(): {
    total: number;
    completed: number;
    inProgress: number;
    cancelled: number;
    averageCompletionRate: number;
    byCategory: Record<string, number>;
  } {
    const completed = this.executions.filter((e) => e.status === "completed");
    const inProgress = this.executions.filter((e) => e.status === "in_progress");
    const cancelled = this.executions.filter((e) => e.status === "cancelled");

    const completionRates = completed.map((e) => (e.passedItems / e.totalItems) * 100);
    const averageCompletionRate =
      completionRates.length > 0
        ? completionRates.reduce((a, b) => a + b, 0) / completionRates.length
        : 0;

    const byCategory: Record<string, number> = {};
    this.executions.forEach((e) => {
      const template = this.getTemplateById(e.templateId);
      if (template) {
        byCategory[template.category] = (byCategory[template.category] || 0) + 1;
      }
    });

    return {
      total: this.executions.length,
      completed: completed.length,
      inProgress: inProgress.length,
      cancelled: cancelled.length,
      averageCompletionRate,
      byCategory,
    };
  }
}

// Exportar instância singleton
export const checklistService = ChecklistService.getInstance();
