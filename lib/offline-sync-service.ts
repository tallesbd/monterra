import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { trpc } from "./trpc";

// Tipos para o sistema de sincronização
export type SyncOperation = "create" | "update" | "delete";
export type EntityType = "ticket" | "pathology" | "asbuilt" | "maintenance" | "checklist" | "dossier";

export interface SyncQueueItem {
  id: string;
  operation: SyncOperation;
  entityType: EntityType;
  entityId: string;
  data: Record<string, any>;
  createdAt: string;
  retryCount: number;
  lastError?: string;
}

export interface CachedEntity<T = any> {
  data: T;
  cachedAt: string;
  syncedAt?: string;
  isOffline: boolean;
}

// Chaves de armazenamento
const STORAGE_KEYS = {
  SYNC_QUEUE: "@manualluxo/sync_queue",
  TICKETS_CACHE: "@manualluxo/cache/tickets",
  PATHOLOGIES_CACHE: "@manualluxo/cache/pathologies",
  ASBUILT_CACHE: "@manualluxo/cache/asbuilt",
  MAINTENANCES_CACHE: "@manualluxo/cache/maintenances",
  CHECKLISTS_CACHE: "@manualluxo/cache/checklists",
  DOSSIER_CACHE: "@manualluxo/cache/dossier",
  MANUALS_CACHE: "@manualluxo/cache/manuals",
  LAST_SYNC: "@manualluxo/last_sync",
  OFFLINE_MODE: "@manualluxo/offline_mode",
};

// Estado de conexão
let isOnline = true;
let connectionListeners: ((online: boolean) => void)[] = [];

// Inicializar monitoramento de conexão
export function initNetworkMonitoring() {
  NetInfo.addEventListener((state: NetInfoState) => {
    const wasOnline = isOnline;
    isOnline = state.isConnected ?? false;
    
    // Notificar listeners
    connectionListeners.forEach(listener => listener(isOnline));
    
    // Se voltou online, tentar sincronizar
    if (!wasOnline && isOnline) {
      processSyncQueue();
    }
  });
}

// Adicionar listener de conexão
export function addConnectionListener(listener: (online: boolean) => void) {
  connectionListeners.push(listener);
  return () => {
    connectionListeners = connectionListeners.filter(l => l !== listener);
  };
}

// Verificar status de conexão
export function getConnectionStatus(): boolean {
  return isOnline;
}

// Verificar conexão atual
export async function checkConnection(): Promise<boolean> {
  const state = await NetInfo.fetch();
  isOnline = state.isConnected ?? false;
  return isOnline;
}

// ==================== FILA DE SINCRONIZAÇÃO ====================

// Gerar ID único
function generateSyncId(): string {
  return `sync_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Obter fila de sincronização
export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("[OfflineSync] Erro ao obter fila:", error);
    return [];
  }
}

// Adicionar item à fila de sincronização
export async function addToSyncQueue(
  operation: SyncOperation,
  entityType: EntityType,
  entityId: string,
  data: Record<string, any>
): Promise<void> {
  try {
    const queue = await getSyncQueue();
    
    // Verificar se já existe uma operação pendente para esta entidade
    const existingIndex = queue.findIndex(
      item => item.entityType === entityType && item.entityId === entityId
    );
    
    const newItem: SyncQueueItem = {
      id: generateSyncId(),
      operation,
      entityType,
      entityId,
      data,
      createdAt: new Date().toISOString(),
      retryCount: 0,
    };
    
    if (existingIndex >= 0) {
      // Substituir operação existente (última escrita vence)
      queue[existingIndex] = newItem;
    } else {
      queue.push(newItem);
    }
    
    await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
    
    // Se online, tentar sincronizar imediatamente
    if (isOnline) {
      processSyncQueue();
    }
  } catch (error) {
    console.error("[OfflineSync] Erro ao adicionar à fila:", error);
  }
}

// Remover item da fila
async function removeFromSyncQueue(id: string): Promise<void> {
  try {
    const queue = await getSyncQueue();
    const filtered = queue.filter(item => item.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(filtered));
  } catch (error) {
    console.error("[OfflineSync] Erro ao remover da fila:", error);
  }
}

// Atualizar item na fila (para retry)
async function updateSyncQueueItem(id: string, updates: Partial<SyncQueueItem>): Promise<void> {
  try {
    const queue = await getSyncQueue();
    const index = queue.findIndex(item => item.id === id);
    if (index >= 0) {
      queue[index] = { ...queue[index], ...updates };
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
    }
  } catch (error) {
    console.error("[OfflineSync] Erro ao atualizar item na fila:", error);
  }
}

// Processar fila de sincronização
export async function processSyncQueue(): Promise<{ success: number; failed: number }> {
  if (!isOnline) {
    return { success: 0, failed: 0 };
  }
  
  const queue = await getSyncQueue();
  let success = 0;
  let failed = 0;
  
  for (const item of queue) {
    try {
      await syncItem(item);
      await removeFromSyncQueue(item.id);
      success++;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
      
      if (item.retryCount >= 3) {
        // Mover para falhas permanentes ou notificar usuário
        console.error(`[OfflineSync] Item ${item.id} falhou após 3 tentativas:`, errorMessage);
        await removeFromSyncQueue(item.id);
        failed++;
      } else {
        // Incrementar contador de retry
        await updateSyncQueueItem(item.id, {
          retryCount: item.retryCount + 1,
          lastError: errorMessage,
        });
        failed++;
      }
    }
  }
  
  // Atualizar timestamp de última sincronização
  if (success > 0) {
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
  }
  
  return { success, failed };
}

// Sincronizar item individual
async function syncItem(item: SyncQueueItem): Promise<void> {
  const { operation, entityType, entityId, data } = item;
  
  // Nota: Em produção, estas chamadas usariam o cliente tRPC real
  // Por enquanto, simulamos a estrutura para demonstração
  
  switch (entityType) {
    case "ticket":
      if (operation === "create") {
        // await trpc.tickets.create.mutate({ ...data, localId: entityId });
        console.log(`[Sync] Criando ticket: ${entityId}`);
      } else if (operation === "update") {
        // await trpc.tickets.update.mutate({ id: parseInt(entityId), ...data });
        console.log(`[Sync] Atualizando ticket: ${entityId}`);
      } else if (operation === "delete") {
        // await trpc.tickets.delete.mutate({ id: parseInt(entityId) });
        console.log(`[Sync] Deletando ticket: ${entityId}`);
      }
      break;
      
    case "pathology":
      if (operation === "create") {
        console.log(`[Sync] Criando patologia: ${entityId}`);
      } else if (operation === "update") {
        console.log(`[Sync] Atualizando patologia: ${entityId}`);
      } else if (operation === "delete") {
        console.log(`[Sync] Deletando patologia: ${entityId}`);
      }
      break;
      
    case "asbuilt":
      if (operation === "create") {
        console.log(`[Sync] Criando As-Built: ${entityId}`);
      } else if (operation === "update") {
        console.log(`[Sync] Atualizando As-Built: ${entityId}`);
      } else if (operation === "delete") {
        console.log(`[Sync] Deletando As-Built: ${entityId}`);
      }
      break;
      
    case "maintenance":
      if (operation === "create") {
        console.log(`[Sync] Criando manutenção: ${entityId}`);
      } else if (operation === "update") {
        console.log(`[Sync] Atualizando manutenção: ${entityId}`);
      } else if (operation === "delete") {
        console.log(`[Sync] Deletando manutenção: ${entityId}`);
      }
      break;
      
    case "checklist":
      if (operation === "create") {
        console.log(`[Sync] Criando checklist: ${entityId}`);
      } else if (operation === "update") {
        console.log(`[Sync] Atualizando checklist: ${entityId}`);
      }
      break;
      
    case "dossier":
      if (operation === "create") {
        console.log(`[Sync] Criando evento dossiê: ${entityId}`);
      }
      break;
  }
}

// ==================== CACHE LOCAL ====================

// Obter cache de entidade
export async function getCache<T>(entityType: EntityType): Promise<CachedEntity<T[]> | null> {
  try {
    const key = getCacheKey(entityType);
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`[OfflineSync] Erro ao obter cache de ${entityType}:`, error);
    return null;
  }
}

// Salvar cache de entidade
export async function setCache<T>(entityType: EntityType, data: T[]): Promise<void> {
  try {
    const key = getCacheKey(entityType);
    const cached: CachedEntity<T[]> = {
      data,
      cachedAt: new Date().toISOString(),
      syncedAt: isOnline ? new Date().toISOString() : undefined,
      isOffline: !isOnline,
    };
    await AsyncStorage.setItem(key, JSON.stringify(cached));
  } catch (error) {
    console.error(`[OfflineSync] Erro ao salvar cache de ${entityType}:`, error);
  }
}

// Adicionar item ao cache
export async function addToCache<T extends { id: string }>(
  entityType: EntityType,
  item: T
): Promise<void> {
  try {
    const cached = await getCache<T>(entityType);
    const data = cached?.data || [];
    data.push(item);
    await setCache(entityType, data);
  } catch (error) {
    console.error(`[OfflineSync] Erro ao adicionar ao cache de ${entityType}:`, error);
  }
}

// Atualizar item no cache
export async function updateInCache<T extends { id: string }>(
  entityType: EntityType,
  itemId: string,
  updates: Partial<T>
): Promise<void> {
  try {
    const cached = await getCache<T>(entityType);
    if (!cached) return;
    
    const data = cached.data.map(item =>
      item.id === itemId ? { ...item, ...updates } : item
    );
    await setCache(entityType, data);
  } catch (error) {
    console.error(`[OfflineSync] Erro ao atualizar cache de ${entityType}:`, error);
  }
}

// Remover item do cache
export async function removeFromCache<T extends { id: string }>(
  entityType: EntityType,
  itemId: string
): Promise<void> {
  try {
    const cached = await getCache<T>(entityType);
    if (!cached) return;
    
    const data = cached.data.filter(item => item.id !== itemId);
    await setCache(entityType, data);
  } catch (error) {
    console.error(`[OfflineSync] Erro ao remover do cache de ${entityType}:`, error);
  }
}

// Limpar cache de entidade
export async function clearCache(entityType: EntityType): Promise<void> {
  try {
    const key = getCacheKey(entityType);
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`[OfflineSync] Erro ao limpar cache de ${entityType}:`, error);
  }
}

// Limpar todo o cache
export async function clearAllCache(): Promise<void> {
  try {
    const keys = Object.values(STORAGE_KEYS).filter(k => k.includes("/cache/"));
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.error("[OfflineSync] Erro ao limpar todo o cache:", error);
  }
}

// Obter chave de cache
function getCacheKey(entityType: EntityType): string {
  const keyMap: Record<EntityType, string> = {
    ticket: STORAGE_KEYS.TICKETS_CACHE,
    pathology: STORAGE_KEYS.PATHOLOGIES_CACHE,
    asbuilt: STORAGE_KEYS.ASBUILT_CACHE,
    maintenance: STORAGE_KEYS.MAINTENANCES_CACHE,
    checklist: STORAGE_KEYS.CHECKLISTS_CACHE,
    dossier: STORAGE_KEYS.DOSSIER_CACHE,
  };
  return keyMap[entityType];
}

// ==================== CACHE DE MANUAIS ====================

export interface CachedManual {
  id: string;
  name: string;
  category: string;
  data: any;
  cachedAt: string;
}

// Salvar manual para acesso offline
export async function cacheManual(manual: CachedManual): Promise<void> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MANUALS_CACHE);
    const manuals: CachedManual[] = data ? JSON.parse(data) : [];
    
    const existingIndex = manuals.findIndex(m => m.id === manual.id);
    if (existingIndex >= 0) {
      manuals[existingIndex] = manual;
    } else {
      manuals.push(manual);
    }
    
    await AsyncStorage.setItem(STORAGE_KEYS.MANUALS_CACHE, JSON.stringify(manuals));
  } catch (error) {
    console.error("[OfflineSync] Erro ao cachear manual:", error);
  }
}

// Obter manuais cacheados
export async function getCachedManuals(): Promise<CachedManual[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MANUALS_CACHE);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("[OfflineSync] Erro ao obter manuais cacheados:", error);
    return [];
  }
}

// Obter manual específico do cache
export async function getCachedManual(manualId: string): Promise<CachedManual | null> {
  try {
    const manuals = await getCachedManuals();
    return manuals.find(m => m.id === manualId) || null;
  } catch (error) {
    console.error("[OfflineSync] Erro ao obter manual do cache:", error);
    return null;
  }
}

// ==================== INFORMAÇÕES DE SINCRONIZAÇÃO ====================

// Obter timestamp da última sincronização
export async function getLastSyncTime(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
  } catch (error) {
    console.error("[OfflineSync] Erro ao obter última sincronização:", error);
    return null;
  }
}

// Obter status de sincronização
export async function getSyncStatus(): Promise<{
  isOnline: boolean;
  pendingItems: number;
  lastSync: string | null;
}> {
  const queue = await getSyncQueue();
  const lastSync = await getLastSyncTime();
  
  return {
    isOnline,
    pendingItems: queue.length,
    lastSync,
  };
}

// ==================== OPERAÇÕES OFFLINE-FIRST ====================

// Criar entidade (offline-first)
export async function createOfflineFirst<T extends { id?: string }>(
  entityType: EntityType,
  data: T
): Promise<string> {
  const localId = `local_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const entityWithId = { ...data, id: localId };
  
  // Salvar no cache local
  await addToCache(entityType, entityWithId as any);
  
  // Adicionar à fila de sincronização
  await addToSyncQueue("create", entityType, localId, data as Record<string, any>);
  
  return localId;
}

// Atualizar entidade (offline-first)
export async function updateOfflineFirst<T extends { id: string }>(
  entityType: EntityType,
  entityId: string,
  updates: Partial<T>
): Promise<void> {
  // Atualizar no cache local
  await updateInCache(entityType, entityId, updates);
  
  // Adicionar à fila de sincronização
  await addToSyncQueue("update", entityType, entityId, updates as Record<string, any>);
}

// Deletar entidade (offline-first)
export async function deleteOfflineFirst(
  entityType: EntityType,
  entityId: string
): Promise<void> {
  // Remover do cache local
  await removeFromCache(entityType, entityId);
  
  // Adicionar à fila de sincronização
  await addToSyncQueue("delete", entityType, entityId, {});
}

// ==================== EXPORTAÇÕES ====================

export const OfflineSyncService = {
  // Inicialização
  initNetworkMonitoring,
  addConnectionListener,
  getConnectionStatus,
  checkConnection,
  
  // Fila de sincronização
  getSyncQueue,
  addToSyncQueue,
  processSyncQueue,
  
  // Cache
  getCache,
  setCache,
  addToCache,
  updateInCache,
  removeFromCache,
  clearCache,
  clearAllCache,
  
  // Manuais
  cacheManual,
  getCachedManuals,
  getCachedManual,
  
  // Status
  getLastSyncTime,
  getSyncStatus,
  
  // Operações offline-first
  createOfflineFirst,
  updateOfflineFirst,
  deleteOfflineFirst,
};

export default OfflineSyncService;
