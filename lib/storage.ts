import AsyncStorage from "@react-native-async-storage/async-storage";

// Keys para o AsyncStorage
const STORAGE_KEYS = {
  USER_SETTINGS: "@manualluxo:user_settings",
  PROPERTY_DATA: "@manualluxo:property_data",
  TICKETS: "@manualluxo:tickets",
  FAVORITES: "@manualluxo:favorites",
  DOSSIER_EVENTS: "@manualluxo:dossier_events",
  OFFLINE_MANUALS: "@manualluxo:offline_manuals",
} as const;

// Tipos de dados
export interface UserSettings {
  notificationsEnabled: boolean;
  maintenanceAlerts: boolean;
  ticketUpdates: boolean;
  theme: "light" | "dark" | "system";
  language: string;
}

export interface PropertyData {
  name: string;
  unit: string;
  tower: string;
  area: string;
  address: string;
  city: string;
  deliveryDate: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "open" | "in_progress" | "resolved";
  priority: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
  photos: string[];
}

export interface DossierEvent {
  id: string;
  type: "maintenance" | "ticket" | "warranty" | "document" | "inspection";
  title: string;
  description: string;
  date: string;
  time: string;
  hash: string;
  verified: boolean;
  details: Record<string, unknown>;
}

// Funções de storage genéricas
async function getItem<T>(key: string): Promise<T | null> {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return null;
  }
}

async function setItem<T>(key: string, value: T): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing ${key}:`, error);
    return false;
  }
}

async function removeItem(key: string): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing ${key}:`, error);
    return false;
  }
}

// User Settings
export async function getUserSettings(): Promise<UserSettings> {
  const settings = await getItem<UserSettings>(STORAGE_KEYS.USER_SETTINGS);
  return settings || {
    notificationsEnabled: true,
    maintenanceAlerts: true,
    ticketUpdates: true,
    theme: "system",
    language: "pt-BR",
  };
}

export async function saveUserSettings(settings: UserSettings): Promise<boolean> {
  return setItem(STORAGE_KEYS.USER_SETTINGS, settings);
}

// Property Data
export async function getPropertyData(): Promise<PropertyData | null> {
  return getItem<PropertyData>(STORAGE_KEYS.PROPERTY_DATA);
}

export async function savePropertyData(data: PropertyData): Promise<boolean> {
  return setItem(STORAGE_KEYS.PROPERTY_DATA, data);
}

// Tickets
export async function getTickets(): Promise<Ticket[]> {
  const tickets = await getItem<Ticket[]>(STORAGE_KEYS.TICKETS);
  return tickets || [];
}

export async function saveTickets(tickets: Ticket[]): Promise<boolean> {
  return setItem(STORAGE_KEYS.TICKETS, tickets);
}

export async function addTicket(ticket: Ticket): Promise<boolean> {
  const tickets = await getTickets();
  tickets.unshift(ticket);
  return saveTickets(tickets);
}

export async function updateTicket(id: string, updates: Partial<Ticket>): Promise<boolean> {
  const tickets = await getTickets();
  const index = tickets.findIndex(t => t.id === id);
  if (index === -1) return false;
  
  tickets[index] = { ...tickets[index], ...updates };
  return saveTickets(tickets);
}

// Favorites
export async function getFavorites(): Promise<string[]> {
  const favorites = await getItem<string[]>(STORAGE_KEYS.FAVORITES);
  return favorites || [];
}

export async function toggleFavorite(id: string): Promise<boolean> {
  const favorites = await getFavorites();
  const index = favorites.indexOf(id);
  
  if (index === -1) {
    favorites.push(id);
  } else {
    favorites.splice(index, 1);
  }
  
  return setItem(STORAGE_KEYS.FAVORITES, favorites);
}

// Dossier Events
export async function getDossierEvents(): Promise<DossierEvent[]> {
  const events = await getItem<DossierEvent[]>(STORAGE_KEYS.DOSSIER_EVENTS);
  return events || [];
}

export async function addDossierEvent(event: DossierEvent): Promise<boolean> {
  const events = await getDossierEvents();
  events.unshift(event);
  return setItem(STORAGE_KEYS.DOSSIER_EVENTS, events);
}

// Offline Manuals
export async function getOfflineManuals(): Promise<string[]> {
  const manuals = await getItem<string[]>(STORAGE_KEYS.OFFLINE_MANUALS);
  return manuals || [];
}

export async function saveOfflineManual(manualId: string): Promise<boolean> {
  const manuals = await getOfflineManuals();
  if (!manuals.includes(manualId)) {
    manuals.push(manualId);
  }
  return setItem(STORAGE_KEYS.OFFLINE_MANUALS, manuals);
}

export async function removeOfflineManual(manualId: string): Promise<boolean> {
  const manuals = await getOfflineManuals();
  const index = manuals.indexOf(manualId);
  if (index !== -1) {
    manuals.splice(index, 1);
  }
  return setItem(STORAGE_KEYS.OFFLINE_MANUALS, manuals);
}

// Clear all data
export async function clearAllData(): Promise<boolean> {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    return true;
  } catch (error) {
    console.error("Error clearing all data:", error);
    return false;
  }
}

// Generate hash for dossier events (simulated blockchain-like hash)
export function generateEventHash(event: Omit<DossierEvent, "hash" | "verified">): string {
  const data = JSON.stringify({
    id: event.id,
    type: event.type,
    title: event.title,
    date: event.date,
    time: event.time,
  });
  
  // Simple hash simulation (in production, use crypto library)
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  return Math.abs(hash).toString(16).padStart(12, "0").slice(0, 12);
}
