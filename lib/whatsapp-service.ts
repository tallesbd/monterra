import AsyncStorage from "@react-native-async-storage/async-storage";

// Tipos para o serviço WhatsApp Business
export type MessageType = "text" | "template" | "image" | "document";
export type MessageStatus = "pending" | "sent" | "delivered" | "read" | "failed";
export type NotificationType = 
  | "ticket_created"
  | "ticket_updated"
  | "ticket_resolved"
  | "maintenance_reminder"
  | "maintenance_overdue"
  | "pathology_alert"
  | "checklist_completed"
  | "document_signed";

export interface WhatsAppContact {
  id: string;
  name: string;
  phone: string;
  countryCode: string;
  formattedPhone: string;
  isVerified: boolean;
  optIn: boolean;
  optInDate?: string;
  createdAt: string;
}

export interface WhatsAppMessage {
  id: string;
  contactId: string;
  contactPhone: string;
  type: MessageType;
  templateName?: string;
  content: string;
  variables?: Record<string, string>;
  status: MessageStatus;
  notificationType?: NotificationType;
  relatedEntityId?: string;
  relatedEntityType?: string;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  failedReason?: string;
  createdAt: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  category: "utility" | "marketing" | "authentication";
  language: string;
  status: "approved" | "pending" | "rejected";
  components: {
    type: "header" | "body" | "footer" | "button";
    text?: string;
    format?: "text" | "image" | "document";
    example?: string[];
  }[];
  variables: string[];
}

export interface WhatsAppPreferences {
  enabled: boolean;
  ticketNotifications: boolean;
  maintenanceReminders: boolean;
  pathologyAlerts: boolean;
  checklistNotifications: boolean;
  documentNotifications: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

// Chaves de armazenamento
const STORAGE_KEYS = {
  CONTACTS: "@manualluxo/whatsapp_contacts",
  MESSAGES: "@manualluxo/whatsapp_messages",
  PREFERENCES: "@manualluxo/whatsapp_preferences",
  PENDING_QUEUE: "@manualluxo/whatsapp_pending_queue",
};

// Templates de mensagem pré-definidos
const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: "ticket_created",
    name: "Novo Ticket Criado",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "🎫 Novo Ticket de Assistência" },
      { type: "body", text: "Olá {{1}}, seu ticket #{{2}} foi criado com sucesso.\n\nAssunto: {{3}}\nPrioridade: {{4}}\n\nNossa equipe entrará em contato em breve." },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "numero_ticket", "assunto", "prioridade"],
  },
  {
    id: "ticket_updated",
    name: "Atualização de Ticket",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "📝 Atualização do Ticket" },
      { type: "body", text: "Olá {{1}}, seu ticket #{{2}} foi atualizado.\n\nNovo status: {{3}}\nMensagem: {{4}}" },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "numero_ticket", "status", "mensagem"],
  },
  {
    id: "ticket_resolved",
    name: "Ticket Resolvido",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "✅ Ticket Resolvido" },
      { type: "body", text: "Olá {{1}}, seu ticket #{{2}} foi resolvido!\n\nResolução: {{3}}\n\nPor favor, avalie nosso atendimento no app." },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "numero_ticket", "resolucao"],
  },
  {
    id: "maintenance_reminder",
    name: "Lembrete de Manutenção",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "🔧 Lembrete de Manutenção" },
      { type: "body", text: "Olá {{1}}, você tem uma manutenção agendada.\n\n📅 Data: {{2}}\n🏠 Local: {{3}}\n🔧 Tipo: {{4}}\n\nNão se esqueça de preparar o acesso ao local." },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "data", "local", "tipo"],
  },
  {
    id: "maintenance_overdue",
    name: "Manutenção Atrasada",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "⚠️ Manutenção Atrasada" },
      { type: "body", text: "Olá {{1}}, a manutenção de {{2}} está atrasada!\n\n📅 Data prevista: {{3}}\n⏰ Dias de atraso: {{4}}\n\nPor favor, entre em contato para reagendar." },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "tipo", "data_prevista", "dias_atraso"],
  },
  {
    id: "pathology_alert",
    name: "Alerta de Patologia",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "🚨 Alerta de Patologia" },
      { type: "body", text: "Olá {{1}}, foi identificada uma nova patologia no seu imóvel.\n\n📍 Local: {{2}}\n⚠️ Severidade: {{3}}\n📝 Descrição: {{4}}\n\nNossa equipe técnica entrará em contato." },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "local", "severidade", "descricao"],
  },
  {
    id: "checklist_completed",
    name: "Checklist Concluído",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "📋 Vistoria Concluída" },
      { type: "body", text: "Olá {{1}}, a vistoria do seu imóvel foi concluída.\n\n📅 Data: {{2}}\n👷 Técnico: {{3}}\n✅ Itens verificados: {{4}}\n\nO relatório completo está disponível no app." },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "data", "tecnico", "itens"],
  },
  {
    id: "document_signed",
    name: "Documento Assinado",
    category: "utility",
    language: "pt_BR",
    status: "approved",
    components: [
      { type: "header", text: "✍️ Documento Assinado" },
      { type: "body", text: "Olá {{1}}, o documento {{2}} foi assinado digitalmente.\n\n📅 Data: {{3}}\n🔐 Assinante: {{4}}\n\nO documento está disponível no dossiê jurídico." },
      { type: "footer", text: "ManualLuxo - Gestão de Edifícios" },
    ],
    variables: ["nome", "documento", "data", "assinante"],
  },
];

// ==================== GERENCIAMENTO DE CONTATOS ====================

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// Formatar número de telefone
export function formatPhoneNumber(phone: string, countryCode: string = "55"): string {
  const cleaned = phone.replace(/\D/g, "");
  return `+${countryCode}${cleaned}`;
}

// Validar número de telefone brasileiro
export function validateBrazilianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, "");
  // Aceita números com 10 ou 11 dígitos (com ou sem 9)
  return /^[1-9]{2}9?[0-9]{8}$/.test(cleaned);
}

// Obter contatos
export async function getContacts(): Promise<WhatsAppContact[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CONTACTS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("[WhatsApp] Erro ao obter contatos:", error);
    return [];
  }
}

// Adicionar contato
export async function addContact(
  name: string,
  phone: string,
  countryCode: string = "55"
): Promise<WhatsAppContact> {
  try {
    const contacts = await getContacts();
    
    const newContact: WhatsAppContact = {
      id: generateId(),
      name,
      phone: phone.replace(/\D/g, ""),
      countryCode,
      formattedPhone: formatPhoneNumber(phone, countryCode),
      isVerified: false,
      optIn: true,
      optInDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    
    contacts.push(newContact);
    await AsyncStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
    
    return newContact;
  } catch (error) {
    console.error("[WhatsApp] Erro ao adicionar contato:", error);
    throw error;
  }
}

// Remover contato
export async function removeContact(id: string): Promise<void> {
  try {
    const contacts = await getContacts();
    const filtered = contacts.filter(c => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(filtered));
  } catch (error) {
    console.error("[WhatsApp] Erro ao remover contato:", error);
    throw error;
  }
}

// Atualizar opt-in do contato
export async function updateContactOptIn(id: string, optIn: boolean): Promise<void> {
  try {
    const contacts = await getContacts();
    const index = contacts.findIndex(c => c.id === id);
    
    if (index !== -1) {
      contacts[index].optIn = optIn;
      if (optIn) {
        contacts[index].optInDate = new Date().toISOString();
      }
      await AsyncStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
    }
  } catch (error) {
    console.error("[WhatsApp] Erro ao atualizar opt-in:", error);
    throw error;
  }
}

// ==================== ENVIO DE MENSAGENS ====================

// Obter mensagens
export async function getMessages(contactId?: string): Promise<WhatsAppMessage[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MESSAGES);
    const messages: WhatsAppMessage[] = data ? JSON.parse(data) : [];
    
    if (contactId) {
      return messages.filter(m => m.contactId === contactId);
    }
    
    return messages;
  } catch (error) {
    console.error("[WhatsApp] Erro ao obter mensagens:", error);
    return [];
  }
}

// Salvar mensagem
async function saveMessage(message: WhatsAppMessage): Promise<void> {
  try {
    const messages = await getMessages();
    messages.push(message);
    await AsyncStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  } catch (error) {
    console.error("[WhatsApp] Erro ao salvar mensagem:", error);
    throw error;
  }
}

// Atualizar status da mensagem
export async function updateMessageStatus(
  messageId: string,
  status: MessageStatus,
  timestamp?: string
): Promise<void> {
  try {
    const messages = await getMessages();
    const index = messages.findIndex(m => m.id === messageId);
    
    if (index !== -1) {
      messages[index].status = status;
      
      if (status === "sent") {
        messages[index].sentAt = timestamp || new Date().toISOString();
      } else if (status === "delivered") {
        messages[index].deliveredAt = timestamp || new Date().toISOString();
      } else if (status === "read") {
        messages[index].readAt = timestamp || new Date().toISOString();
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    }
  } catch (error) {
    console.error("[WhatsApp] Erro ao atualizar status:", error);
    throw error;
  }
}

// Enviar mensagem de texto
export async function sendTextMessage(
  contactId: string,
  contactPhone: string,
  content: string
): Promise<WhatsAppMessage> {
  const message: WhatsAppMessage = {
    id: generateId(),
    contactId,
    contactPhone,
    type: "text",
    content,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  
  await saveMessage(message);
  
  // Simular envio (em produção, chamar API do WhatsApp Business)
  setTimeout(async () => {
    await updateMessageStatus(message.id, "sent");
    setTimeout(async () => {
      await updateMessageStatus(message.id, "delivered");
    }, 1000);
  }, 500);
  
  return message;
}

// Enviar mensagem de template
export async function sendTemplateMessage(
  contactId: string,
  contactPhone: string,
  templateName: string,
  variables: Record<string, string>,
  notificationType?: NotificationType,
  relatedEntityId?: string,
  relatedEntityType?: string
): Promise<WhatsAppMessage> {
  const template = MESSAGE_TEMPLATES.find(t => t.id === templateName);
  
  if (!template) {
    throw new Error(`Template ${templateName} não encontrado`);
  }
  
  // Montar conteúdo da mensagem
  let content = "";
  template.components.forEach(component => {
    if (component.text) {
      let text = component.text;
      // Substituir variáveis
      Object.entries(variables).forEach(([key, value], index) => {
        text = text.replace(`{{${index + 1}}}`, value);
      });
      content += text + "\n";
    }
  });
  
  const message: WhatsAppMessage = {
    id: generateId(),
    contactId,
    contactPhone,
    type: "template",
    templateName,
    content: content.trim(),
    variables,
    status: "pending",
    notificationType,
    relatedEntityId,
    relatedEntityType,
    createdAt: new Date().toISOString(),
  };
  
  await saveMessage(message);
  
  // Simular envio
  setTimeout(async () => {
    await updateMessageStatus(message.id, "sent");
    setTimeout(async () => {
      await updateMessageStatus(message.id, "delivered");
    }, 1000);
  }, 500);
  
  return message;
}

// ==================== NOTIFICAÇÕES AUTOMÁTICAS ====================

// Enviar notificação de ticket criado
export async function notifyTicketCreated(
  contactId: string,
  contactPhone: string,
  ticketId: string,
  ticketNumber: string,
  subject: string,
  priority: string,
  userName: string
): Promise<WhatsAppMessage | null> {
  const prefs = await getPreferences();
  if (!prefs.enabled || !prefs.ticketNotifications) return null;
  
  return sendTemplateMessage(
    contactId,
    contactPhone,
    "ticket_created",
    {
      nome: userName,
      numero_ticket: ticketNumber,
      assunto: subject,
      prioridade: priority,
    },
    "ticket_created",
    ticketId,
    "ticket"
  );
}

// Enviar notificação de ticket atualizado
export async function notifyTicketUpdated(
  contactId: string,
  contactPhone: string,
  ticketId: string,
  ticketNumber: string,
  status: string,
  message: string,
  userName: string
): Promise<WhatsAppMessage | null> {
  const prefs = await getPreferences();
  if (!prefs.enabled || !prefs.ticketNotifications) return null;
  
  return sendTemplateMessage(
    contactId,
    contactPhone,
    "ticket_updated",
    {
      nome: userName,
      numero_ticket: ticketNumber,
      status,
      mensagem: message,
    },
    "ticket_updated",
    ticketId,
    "ticket"
  );
}

// Enviar lembrete de manutenção
export async function notifyMaintenanceReminder(
  contactId: string,
  contactPhone: string,
  maintenanceId: string,
  date: string,
  location: string,
  type: string,
  userName: string
): Promise<WhatsAppMessage | null> {
  const prefs = await getPreferences();
  if (!prefs.enabled || !prefs.maintenanceReminders) return null;
  
  return sendTemplateMessage(
    contactId,
    contactPhone,
    "maintenance_reminder",
    {
      nome: userName,
      data: date,
      local: location,
      tipo: type,
    },
    "maintenance_reminder",
    maintenanceId,
    "maintenance"
  );
}

// Enviar alerta de patologia
export async function notifyPathologyAlert(
  contactId: string,
  contactPhone: string,
  pathologyId: string,
  location: string,
  severity: string,
  description: string,
  userName: string
): Promise<WhatsAppMessage | null> {
  const prefs = await getPreferences();
  if (!prefs.enabled || !prefs.pathologyAlerts) return null;
  
  return sendTemplateMessage(
    contactId,
    contactPhone,
    "pathology_alert",
    {
      nome: userName,
      local: location,
      severidade: severity,
      descricao: description,
    },
    "pathology_alert",
    pathologyId,
    "pathology"
  );
}

// ==================== PREFERÊNCIAS ====================

const DEFAULT_PREFERENCES: WhatsAppPreferences = {
  enabled: true,
  ticketNotifications: true,
  maintenanceReminders: true,
  pathologyAlerts: true,
  checklistNotifications: true,
  documentNotifications: true,
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "08:00",
};

// Obter preferências
export async function getPreferences(): Promise<WhatsAppPreferences> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return data ? { ...DEFAULT_PREFERENCES, ...JSON.parse(data) } : DEFAULT_PREFERENCES;
  } catch (error) {
    console.error("[WhatsApp] Erro ao obter preferências:", error);
    return DEFAULT_PREFERENCES;
  }
}

// Salvar preferências
export async function savePreferences(prefs: Partial<WhatsAppPreferences>): Promise<void> {
  try {
    const current = await getPreferences();
    const updated = { ...current, ...prefs };
    await AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
  } catch (error) {
    console.error("[WhatsApp] Erro ao salvar preferências:", error);
    throw error;
  }
}

// ==================== UTILITÁRIOS ====================

// Obter templates disponíveis
export function getMessageTemplates(): MessageTemplate[] {
  return MESSAGE_TEMPLATES;
}

// Obter template por ID
export function getTemplateById(id: string): MessageTemplate | undefined {
  return MESSAGE_TEMPLATES.find(t => t.id === id);
}

// Verificar se está em horário de silêncio
export async function isQuietHours(): Promise<boolean> {
  const prefs = await getPreferences();
  
  if (!prefs.quietHoursEnabled) return false;
  
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
  
  const start = prefs.quietHoursStart;
  const end = prefs.quietHoursEnd;
  
  // Se o horário de início é maior que o fim, significa que passa pela meia-noite
  if (start > end) {
    return currentTime >= start || currentTime < end;
  }
  
  return currentTime >= start && currentTime < end;
}

// Estatísticas de mensagens
export async function getMessageStats(): Promise<{
  total: number;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  byType: Record<NotificationType, number>;
}> {
  const messages = await getMessages();
  
  const stats = {
    total: messages.length,
    sent: messages.filter(m => m.status === "sent").length,
    delivered: messages.filter(m => m.status === "delivered").length,
    read: messages.filter(m => m.status === "read").length,
    failed: messages.filter(m => m.status === "failed").length,
    byType: {} as Record<NotificationType, number>,
  };
  
  messages.forEach(m => {
    if (m.notificationType) {
      stats.byType[m.notificationType] = (stats.byType[m.notificationType] || 0) + 1;
    }
  });
  
  return stats;
}

// ==================== EXPORTAÇÕES ====================

export const WhatsAppService = {
  // Contatos
  getContacts,
  addContact,
  removeContact,
  updateContactOptIn,
  formatPhoneNumber,
  validateBrazilianPhone,
  
  // Mensagens
  getMessages,
  sendTextMessage,
  sendTemplateMessage,
  updateMessageStatus,
  
  // Notificações
  notifyTicketCreated,
  notifyTicketUpdated,
  notifyMaintenanceReminder,
  notifyPathologyAlert,
  
  // Preferências
  getPreferences,
  savePreferences,
  
  // Utilitários
  getMessageTemplates,
  getTemplateById,
  isQuietHours,
  getMessageStats,
};

export default WhatsAppService;
