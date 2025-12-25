import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Tipos
export type NotificationType = 
  | "maintenance_reminder"
  | "ticket_update"
  | "pathology_alert"
  | "asbuilt_approval"
  | "warranty_expiring"
  | "general";

export interface PushNotificationData {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export interface NotificationPreferences {
  enabled: boolean;
  maintenanceReminders: boolean;
  ticketUpdates: boolean;
  pathologyAlerts: boolean;
  asbuiltApprovals: boolean;
  warrantyExpiring: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // "22:00"
  quietHoursEnd: string; // "07:00"
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  enabled: true,
  maintenanceReminders: true,
  ticketUpdates: true,
  pathologyAlerts: true,
  asbuiltApprovals: true,
  warrantyExpiring: true,
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
};

const STORAGE_KEY = "@manualluxo/notification_preferences";
const TOKEN_STORAGE_KEY = "@manualluxo/push_token";

// Configurar comportamento das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Serviço de notificações push
 */
export class PushNotificationService {
  private static instance: PushNotificationService;
  private expoPushToken: string | null = null;
  private preferences: NotificationPreferences = DEFAULT_PREFERENCES;
  private notificationListener: Notifications.EventSubscription | null = null;
  private responseListener: Notifications.EventSubscription | null = null;

  private constructor() {}

  static getInstance(): PushNotificationService {
    if (!PushNotificationService.instance) {
      PushNotificationService.instance = new PushNotificationService();
    }
    return PushNotificationService.instance;
  }

  /**
   * Inicializa o serviço de notificações
   */
  async initialize(): Promise<string | null> {
    // Carregar preferências salvas
    await this.loadPreferences();

    // Verificar se é um dispositivo físico
    if (!Device.isDevice) {
      console.log("Push notifications requerem dispositivo físico");
      return null;
    }

    // Verificar e solicitar permissões
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Permissão para notificações não concedida");
      return null;
    }

    // Configurar canal de notificação para Android
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "ManualLuxo",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#1A1A2E",
      });

      // Canal para manutenções
      await Notifications.setNotificationChannelAsync("maintenance", {
        name: "Manutenções",
        description: "Lembretes de manutenções programadas",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#C9A227",
      });

      // Canal para tickets
      await Notifications.setNotificationChannelAsync("tickets", {
        name: "Tickets",
        description: "Atualizações de tickets de assistência técnica",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#0A7EA4",
      });

      // Canal para alertas
      await Notifications.setNotificationChannelAsync("alerts", {
        name: "Alertas",
        description: "Alertas de patologias e garantias",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: "#EF4444",
      });
    }

    // Obter token de push
    try {
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
      });
      this.expoPushToken = tokenData.data;
      
      // Salvar token localmente
      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, this.expoPushToken);
      
      return this.expoPushToken;
    } catch (error) {
      console.error("Erro ao obter token de push:", error);
      return null;
    }
  }

  /**
   * Registra listeners para notificações
   */
  registerListeners(
    onNotificationReceived?: (notification: Notifications.Notification) => void,
    onNotificationResponse?: (response: Notifications.NotificationResponse) => void
  ): void {
    // Listener para notificações recebidas enquanto o app está aberto
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("Notificação recebida:", notification);
        onNotificationReceived?.(notification);
      }
    );

    // Listener para quando o usuário interage com a notificação
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log("Resposta à notificação:", response);
        onNotificationResponse?.(response);
      }
    );
  }

  /**
   * Remove listeners de notificações
   */
  removeListeners(): void {
    if (this.notificationListener) {
      this.notificationListener.remove();
      this.notificationListener = null;
    }
    if (this.responseListener) {
      this.responseListener.remove();
      this.responseListener = null;
    }
  }

  /**
   * Envia uma notificação local
   */
  async sendLocalNotification(
    notification: PushNotificationData,
    trigger?: Notifications.NotificationTriggerInput
  ): Promise<string> {
    // Verificar preferências
    if (!this.preferences.enabled) {
      console.log("Notificações desabilitadas");
      return "";
    }

    // Verificar preferência específica por tipo
    if (!this.isNotificationTypeEnabled(notification.type)) {
      console.log(`Notificações do tipo ${notification.type} desabilitadas`);
      return "";
    }

    // Verificar horário de silêncio
    if (this.isQuietHours()) {
      console.log("Horário de silêncio ativo");
      return "";
    }

    // Determinar canal Android
    const channelId = this.getChannelForType(notification.type);

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: notification.title,
        body: notification.body,
        data: { type: notification.type, ...notification.data },
        sound: true,
        badge: 1,
        ...(Platform.OS === "android" && { channelId }),
      },
      trigger: trigger || null, // null = imediato
    });

    return notificationId;
  }

  /**
   * Agenda uma notificação para uma data específica
   */
  async scheduleNotification(
    notification: PushNotificationData,
    date: Date
  ): Promise<string> {
    const trigger: Notifications.DateTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
    };

    return this.sendLocalNotification(notification, trigger);
  }

  /**
   * Agenda lembrete de manutenção
   */
  async scheduleMaintenanceReminder(
    maintenanceId: string,
    title: string,
    scheduledDate: Date,
    daysBeforeReminder: number = 1
  ): Promise<string> {
    const reminderDate = new Date(scheduledDate);
    reminderDate.setDate(reminderDate.getDate() - daysBeforeReminder);

    // Não agendar se a data já passou
    if (reminderDate <= new Date()) {
      return "";
    }

    return this.scheduleNotification(
      {
        type: "maintenance_reminder",
        title: "Lembrete de Manutenção",
        body: `${title} agendada para ${scheduledDate.toLocaleDateString("pt-BR")}`,
        data: { maintenanceId },
      },
      reminderDate
    );
  }

  /**
   * Notifica atualização de ticket
   */
  async notifyTicketUpdate(
    ticketId: string,
    ticketTitle: string,
    status: string
  ): Promise<string> {
    return this.sendLocalNotification({
      type: "ticket_update",
      title: "Ticket Atualizado",
      body: `${ticketTitle}: ${status}`,
      data: { ticketId },
    });
  }

  /**
   * Notifica alerta de patologia
   */
  async notifyPathologyAlert(
    pathologyId: string,
    title: string,
    severity: string
  ): Promise<string> {
    return this.sendLocalNotification({
      type: "pathology_alert",
      title: `Patologia ${severity === "critical" ? "Crítica" : "Identificada"}`,
      body: title,
      data: { pathologyId, severity },
    });
  }

  /**
   * Notifica vencimento de garantia
   */
  async notifyWarrantyExpiring(
    componentName: string,
    expirationDate: Date
  ): Promise<string> {
    return this.sendLocalNotification({
      type: "warranty_expiring",
      title: "Garantia Expirando",
      body: `A garantia de ${componentName} expira em ${expirationDate.toLocaleDateString("pt-BR")}`,
      data: { componentName, expirationDate: expirationDate.toISOString() },
    });
  }

  /**
   * Cancela uma notificação agendada
   */
  async cancelNotification(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }

  /**
   * Cancela todas as notificações agendadas
   */
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Obtém todas as notificações agendadas
   */
  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return Notifications.getAllScheduledNotificationsAsync();
  }

  /**
   * Define o badge do app
   */
  async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  }

  /**
   * Obtém o badge atual
   */
  async getBadgeCount(): Promise<number> {
    return Notifications.getBadgeCountAsync();
  }

  /**
   * Carrega preferências do storage
   */
  async loadPreferences(): Promise<NotificationPreferences> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.preferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error("Erro ao carregar preferências:", error);
    }
    return this.preferences;
  }

  /**
   * Salva preferências no storage
   */
  async savePreferences(preferences: Partial<NotificationPreferences>): Promise<void> {
    this.preferences = { ...this.preferences, ...preferences };
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.preferences));
    } catch (error) {
      console.error("Erro ao salvar preferências:", error);
    }
  }

  /**
   * Obtém preferências atuais
   */
  getPreferences(): NotificationPreferences {
    return { ...this.preferences };
  }

  /**
   * Obtém o token de push
   */
  getToken(): string | null {
    return this.expoPushToken;
  }

  // Métodos privados auxiliares

  private isNotificationTypeEnabled(type: NotificationType): boolean {
    switch (type) {
      case "maintenance_reminder":
        return this.preferences.maintenanceReminders;
      case "ticket_update":
        return this.preferences.ticketUpdates;
      case "pathology_alert":
        return this.preferences.pathologyAlerts;
      case "asbuilt_approval":
        return this.preferences.asbuiltApprovals;
      case "warranty_expiring":
        return this.preferences.warrantyExpiring;
      default:
        return true;
    }
  }

  private isQuietHours(): boolean {
    if (!this.preferences.quietHoursEnabled) return false;

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    
    const start = this.preferences.quietHoursStart;
    const end = this.preferences.quietHoursEnd;

    // Verificar se o horário atual está no período de silêncio
    if (start <= end) {
      // Período não atravessa meia-noite
      return currentTime >= start && currentTime < end;
    } else {
      // Período atravessa meia-noite
      return currentTime >= start || currentTime < end;
    }
  }

  private getChannelForType(type: NotificationType): string {
    switch (type) {
      case "maintenance_reminder":
        return "maintenance";
      case "ticket_update":
        return "tickets";
      case "pathology_alert":
      case "warranty_expiring":
        return "alerts";
      default:
        return "default";
    }
  }
}

// Exportar instância singleton
export const pushNotificationService = PushNotificationService.getInstance();
