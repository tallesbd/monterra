import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

// ==================== IMPORTS ADICIONAIS ====================
import { and, desc, gte, lte } from "drizzle-orm";
import {
  tickets,
  ticketEvents,
  pathologies,
  asbuiltRecords,
  maintenances,
  checklistExecutions,
  dossierEvents,
  photos,
  properties,
  syncQueue,
  InsertTicket,
  InsertTicketEvent,
  InsertPathology,
  InsertAsbuiltRecord,
  InsertMaintenance,
  InsertChecklistExecution,
  InsertDossierEvent,
  InsertPhoto,
  InsertProperty,
  InsertSyncQueueItem,
} from "../drizzle/schema";

// ==================== PROPERTIES ====================

export async function getUserProperties(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(properties).where(eq(properties.userId, userId)).orderBy(desc(properties.createdAt));
}

export async function createProperty(data: InsertProperty) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(properties).values(data);
  return result[0].insertId;
}

// ==================== TICKETS ====================

export async function getUserTickets(userId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (status) {
    return db.select().from(tickets)
      .where(and(eq(tickets.userId, userId), eq(tickets.status, status as any)))
      .orderBy(desc(tickets.createdAt));
  }
  return db.select().from(tickets).where(eq(tickets.userId, userId)).orderBy(desc(tickets.createdAt));
}

export async function getTicketById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(tickets).where(eq(tickets.id, id));
  return result[0] || null;
}

export async function createTicket(data: InsertTicket) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tickets).values(data);
  return result[0].insertId;
}

export async function updateTicket(id: number, data: Partial<InsertTicket>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tickets).set({ ...data, updatedAt: new Date() }).where(eq(tickets.id, id));
}

export async function deleteTicket(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tickets).where(eq(tickets.id, id));
}

export async function getTicketEvents(ticketId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(ticketEvents).where(eq(ticketEvents.ticketId, ticketId)).orderBy(desc(ticketEvents.createdAt));
}

export async function createTicketEvent(data: InsertTicketEvent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(ticketEvents).values(data);
  return result[0].insertId;
}

// ==================== PATHOLOGIES ====================

export async function getUserPathologies(userId: number, severity?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (severity) {
    return db.select().from(pathologies)
      .where(and(eq(pathologies.userId, userId), eq(pathologies.severity, severity as any)))
      .orderBy(desc(pathologies.createdAt));
  }
  return db.select().from(pathologies).where(eq(pathologies.userId, userId)).orderBy(desc(pathologies.createdAt));
}

export async function getPathologyById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(pathologies).where(eq(pathologies.id, id));
  return result[0] || null;
}

export async function createPathology(data: InsertPathology) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(pathologies).values(data);
  return result[0].insertId;
}

export async function updatePathology(id: number, data: Partial<InsertPathology>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(pathologies).set({ ...data, updatedAt: new Date() }).where(eq(pathologies.id, id));
}

export async function deletePathology(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(pathologies).where(eq(pathologies.id, id));
}

// ==================== AS-BUILT RECORDS ====================

export async function getUserAsbuiltRecords(userId: number, type?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (type) {
    return db.select().from(asbuiltRecords)
      .where(and(eq(asbuiltRecords.userId, userId), eq(asbuiltRecords.type, type as any)))
      .orderBy(desc(asbuiltRecords.createdAt));
  }
  return db.select().from(asbuiltRecords).where(eq(asbuiltRecords.userId, userId)).orderBy(desc(asbuiltRecords.createdAt));
}

export async function getAsbuiltRecordById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(asbuiltRecords).where(eq(asbuiltRecords.id, id));
  return result[0] || null;
}

export async function createAsbuiltRecord(data: InsertAsbuiltRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(asbuiltRecords).values(data);
  return result[0].insertId;
}

export async function updateAsbuiltRecord(id: number, data: Partial<InsertAsbuiltRecord>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(asbuiltRecords).set({ ...data, updatedAt: new Date() }).where(eq(asbuiltRecords.id, id));
}

export async function deleteAsbuiltRecord(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(asbuiltRecords).where(eq(asbuiltRecords.id, id));
}

// ==================== MAINTENANCES ====================

export async function getUserMaintenances(userId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (status) {
    return db.select().from(maintenances)
      .where(and(eq(maintenances.userId, userId), eq(maintenances.status, status as any)))
      .orderBy(desc(maintenances.scheduledDate));
  }
  return db.select().from(maintenances).where(eq(maintenances.userId, userId)).orderBy(desc(maintenances.scheduledDate));
}

export async function getMaintenanceById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(maintenances).where(eq(maintenances.id, id));
  return result[0] || null;
}

export async function getMaintenancesByDateRange(userId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(maintenances)
    .where(and(
      eq(maintenances.userId, userId),
      gte(maintenances.scheduledDate, startDate),
      lte(maintenances.scheduledDate, endDate)
    ))
    .orderBy(maintenances.scheduledDate);
}

export async function createMaintenance(data: InsertMaintenance) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(maintenances).values(data);
  return result[0].insertId;
}

export async function updateMaintenance(id: number, data: Partial<InsertMaintenance>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(maintenances).set({ ...data, updatedAt: new Date() }).where(eq(maintenances.id, id));
}

export async function deleteMaintenance(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(maintenances).where(eq(maintenances.id, id));
}

// ==================== CHECKLIST EXECUTIONS ====================

export async function getUserChecklistExecutions(userId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (status) {
    return db.select().from(checklistExecutions)
      .where(and(eq(checklistExecutions.userId, userId), eq(checklistExecutions.status, status as any)))
      .orderBy(desc(checklistExecutions.createdAt));
  }
  return db.select().from(checklistExecutions).where(eq(checklistExecutions.userId, userId)).orderBy(desc(checklistExecutions.createdAt));
}

export async function getChecklistExecutionById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(checklistExecutions).where(eq(checklistExecutions.id, id));
  return result[0] || null;
}

export async function createChecklistExecution(data: InsertChecklistExecution) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(checklistExecutions).values(data);
  return result[0].insertId;
}

export async function updateChecklistExecution(id: number, data: Partial<InsertChecklistExecution>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(checklistExecutions).set({ ...data, updatedAt: new Date() }).where(eq(checklistExecutions.id, id));
}

// ==================== DOSSIER EVENTS ====================

export async function getUserDossierEvents(userId: number, type?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (type) {
    return db.select().from(dossierEvents)
      .where(and(eq(dossierEvents.userId, userId), eq(dossierEvents.type, type as any)))
      .orderBy(desc(dossierEvents.eventDate));
  }
  return db.select().from(dossierEvents).where(eq(dossierEvents.userId, userId)).orderBy(desc(dossierEvents.eventDate));
}

export async function getDossierEventById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(dossierEvents).where(eq(dossierEvents.id, id));
  return result[0] || null;
}

export async function createDossierEvent(data: InsertDossierEvent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(dossierEvents).values(data);
  return result[0].insertId;
}

// ==================== PHOTOS ====================

export async function getUserPhotos(userId: number, relatedType?: string, relatedId?: number) {
  const db = await getDb();
  if (!db) return [];
  
  if (relatedType && relatedId) {
    return db.select().from(photos)
      .where(and(
        eq(photos.userId, userId),
        eq(photos.relatedType, relatedType),
        eq(photos.relatedId, relatedId)
      ))
      .orderBy(desc(photos.createdAt));
  }
  return db.select().from(photos).where(eq(photos.userId, userId)).orderBy(desc(photos.createdAt));
}

export async function createPhoto(data: InsertPhoto) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(photos).values(data);
  return result[0].insertId;
}

// ==================== SYNC QUEUE ====================

export async function getPendingSyncItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(syncQueue)
    .where(and(eq(syncQueue.userId, userId), eq(syncQueue.status, "pending")))
    .orderBy(syncQueue.createdAt);
}

export async function createSyncQueueItem(data: InsertSyncQueueItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(syncQueue).values(data);
  return result[0].insertId;
}

export async function updateSyncQueueItem(id: number, data: Partial<InsertSyncQueueItem>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(syncQueue).set(data).where(eq(syncQueue.id, id));
}

// ==================== ANALYTICS ====================

export async function getTicketStats(userId: number, startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return { total: 0, open: 0, inProgress: 0, resolved: 0, avgResolutionDays: 0 };
  
  const conditions: any[] = [eq(tickets.userId, userId)];
  if (startDate) conditions.push(gte(tickets.createdAt, startDate));
  if (endDate) conditions.push(lte(tickets.createdAt, endDate));
  
  const allTickets = await db.select().from(tickets).where(and(...conditions));
  
  const total = allTickets.length;
  const open = allTickets.filter(t => t.status === "open").length;
  const inProgress = allTickets.filter(t => t.status === "in_progress").length;
  const resolved = allTickets.filter(t => t.status === "resolved" || t.status === "closed").length;
  
  const resolvedTickets = allTickets.filter(t => t.resolvedAt);
  let avgResolutionDays = 0;
  if (resolvedTickets.length > 0) {
    const totalDays = resolvedTickets.reduce((sum, t) => {
      const created = new Date(t.createdAt).getTime();
      const resolvedTime = new Date(t.resolvedAt!).getTime();
      return sum + (resolvedTime - created) / (1000 * 60 * 60 * 24);
    }, 0);
    avgResolutionDays = Math.round(totalDays / resolvedTickets.length * 10) / 10;
  }
  
  return { total, open, inProgress, resolved, avgResolutionDays };
}

export async function getMaintenanceStats(userId: number, startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return { total: 0, preventive: 0, corrective: 0, predictive: 0, completed: 0, overdue: 0 };
  
  const conditions: any[] = [eq(maintenances.userId, userId)];
  if (startDate) conditions.push(gte(maintenances.scheduledDate, startDate));
  if (endDate) conditions.push(lte(maintenances.scheduledDate, endDate));
  
  const allMaintenances = await db.select().from(maintenances).where(and(...conditions));
  
  return {
    total: allMaintenances.length,
    preventive: allMaintenances.filter(m => m.type === "preventive").length,
    corrective: allMaintenances.filter(m => m.type === "corrective").length,
    predictive: allMaintenances.filter(m => m.type === "predictive").length,
    completed: allMaintenances.filter(m => m.status === "completed").length,
    overdue: allMaintenances.filter(m => m.status === "overdue").length,
  };
}

export async function getPathologyStats(userId: number) {
  const db = await getDb();
  if (!db) return { total: 0, low: 0, moderate: 0, severe: 0, critical: 0, resolved: 0 };
  
  const allPathologies = await db.select().from(pathologies).where(eq(pathologies.userId, userId));
  
  return {
    total: allPathologies.length,
    low: allPathologies.filter(p => p.severity === "low").length,
    moderate: allPathologies.filter(p => p.severity === "moderate").length,
    severe: allPathologies.filter(p => p.severity === "severe").length,
    critical: allPathologies.filter(p => p.severity === "critical").length,
    resolved: allPathologies.filter(p => p.status === "resolved").length,
  };
}

export async function getChecklistStats(userId: number) {
  const db = await getDb();
  if (!db) return { total: 0, completed: 0, inProgress: 0, avgCompletionRate: 0 };
  
  const allExecutions = await db.select().from(checklistExecutions).where(eq(checklistExecutions.userId, userId));
  
  const completed = allExecutions.filter(e => e.status === "completed").length;
  const inProgress = allExecutions.filter(e => e.status === "in_progress").length;
  
  return {
    total: allExecutions.length,
    completed,
    inProgress,
    avgCompletionRate: allExecutions.length > 0 ? Math.round((completed / allExecutions.length) * 100) : 0,
  };
}

export async function getTicketsByMonth(userId: number, year: number) {
  const db = await getDb();
  if (!db) return [];
  
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31, 23, 59, 59);
  
  const allTickets = await db.select().from(tickets)
    .where(and(
      eq(tickets.userId, userId),
      gte(tickets.createdAt, startDate),
      lte(tickets.createdAt, endDate)
    ));
  
  const monthlyData = Array(12).fill(0).map((_, i) => ({
    month: i + 1,
    count: 0,
    resolved: 0,
  }));
  
  allTickets.forEach(ticket => {
    const month = new Date(ticket.createdAt).getMonth();
    monthlyData[month].count++;
    if (ticket.status === "resolved" || ticket.status === "closed") {
      monthlyData[month].resolved++;
    }
  });
  
  return monthlyData;
}


// ==================== BUILDERS (CONSTRUTORAS) ====================
import {
  builders,
  developments,
  units,
  accessRequests,
  builderUsers,
  auditLogs,
  userSessions,
  systemSettings,
  InsertBuilder,
  InsertDevelopment,
  InsertUnit,
  InsertAccessRequest,
  InsertBuilderUser,
  InsertAuditLog,
  InsertUserSession,
  InsertSystemSetting,
} from "../drizzle/schema";

export async function getAllBuilders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(builders).orderBy(desc(builders.createdAt));
}

export async function getBuilderById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(builders).where(eq(builders.id, id));
  return result[0] || null;
}

export async function getBuilderByCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(builders).where(eq(builders.code, code.toUpperCase()));
  return result[0] || null;
}

export async function createBuilder(data: InsertBuilder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(builders).values({
    ...data,
    code: data.code.toUpperCase(),
  });
  return result[0].insertId;
}

export async function updateBuilder(id: number, data: Partial<InsertBuilder>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(builders).set({ ...data, updatedAt: new Date() }).where(eq(builders.id, id));
}

export async function deleteBuilder(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(builders).where(eq(builders.id, id));
}

// ==================== DEVELOPMENTS (EMPREENDIMENTOS) ====================

export async function getDevelopmentsByBuilder(builderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(developments).where(eq(developments.builderId, builderId)).orderBy(desc(developments.createdAt));
}

export async function getDevelopmentById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(developments).where(eq(developments.id, id));
  return result[0] || null;
}

export async function createDevelopment(data: InsertDevelopment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(developments).values(data);
  return result[0].insertId;
}

export async function updateDevelopment(id: number, data: Partial<InsertDevelopment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(developments).set({ ...data, updatedAt: new Date() }).where(eq(developments.id, id));
}

export async function deleteDevelopment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(developments).where(eq(developments.id, id));
}

// ==================== UNITS (UNIDADES) ====================

export async function getUnitsByDevelopment(developmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(units).where(eq(units.developmentId, developmentId)).orderBy(units.number);
}

export async function getUnitById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(units).where(eq(units.id, id));
  return result[0] || null;
}

export async function createUnit(data: InsertUnit) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(units).values(data);
  return result[0].insertId;
}

export async function updateUnit(id: number, data: Partial<InsertUnit>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(units).set({ ...data, updatedAt: new Date() }).where(eq(units.id, id));
}

export async function deleteUnit(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(units).where(eq(units.id, id));
}

export async function bulkCreateUnits(dataArray: InsertUnit[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (dataArray.length === 0) return [];
  const result = await db.insert(units).values(dataArray);
  return result;
}

// ==================== ACCESS REQUESTS (SOLICITAÇÕES DE ACESSO) ====================

export async function getAccessRequestsByBuilder(builderId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (status) {
    return db.select().from(accessRequests)
      .where(and(eq(accessRequests.builderId, builderId), eq(accessRequests.status, status as any)))
      .orderBy(desc(accessRequests.createdAt));
  }
  return db.select().from(accessRequests).where(eq(accessRequests.builderId, builderId)).orderBy(desc(accessRequests.createdAt));
}

export async function getAccessRequestById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(accessRequests).where(eq(accessRequests.id, id));
  return result[0] || null;
}

export async function createAccessRequest(data: InsertAccessRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(accessRequests).values(data);
  return result[0].insertId;
}

export async function updateAccessRequest(id: number, data: Partial<InsertAccessRequest>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(accessRequests).set({ ...data, updatedAt: new Date() }).where(eq(accessRequests.id, id));
}

// ==================== BUILDER USERS (USUÁRIOS DE CONSTRUTORA) ====================

export async function getBuilderUsersByBuilder(builderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(builderUsers).where(eq(builderUsers.builderId, builderId)).orderBy(desc(builderUsers.createdAt));
}

export async function getBuilderUserByUserId(userId: number, builderId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(builderUsers)
    .where(and(eq(builderUsers.userId, userId), eq(builderUsers.builderId, builderId)));
  return result[0] || null;
}

export async function createBuilderUser(data: InsertBuilderUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(builderUsers).values(data);
  return result[0].insertId;
}

export async function updateBuilderUser(id: number, data: Partial<InsertBuilderUser>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(builderUsers).set({ ...data, updatedAt: new Date() }).where(eq(builderUsers.id, id));
}

// ==================== AUDIT LOGS (LOGS DE AUDITORIA) ====================

export async function getAuditLogsByBuilder(builderId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(auditLogs)
    .where(eq(auditLogs.builderId, builderId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}

export async function createAuditLog(data: InsertAuditLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(auditLogs).values(data);
  return result[0].insertId;
}

// ==================== STATISTICS ====================

export async function getBuilderStats(builderId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const devs = await db.select().from(developments).where(eq(developments.builderId, builderId));
  const devIds = devs.map(d => d.id);
  
  let totalUnits = 0;
  let occupiedUnits = 0;
  
  for (const devId of devIds) {
    const devUnits = await db.select().from(units).where(eq(units.developmentId, devId));
    totalUnits += devUnits.length;
    occupiedUnits += devUnits.filter(u => u.status === "occupied").length;
  }
  
  const pendingRequests = await db.select().from(accessRequests)
    .where(and(eq(accessRequests.builderId, builderId), eq(accessRequests.status, "pending")));
  
  const builderUsersList = await db.select().from(builderUsers).where(eq(builderUsers.builderId, builderId));
  
  return {
    totalDevelopments: devs.length,
    totalUnits,
    occupiedUnits,
    pendingRequests: pendingRequests.length,
    totalUsers: builderUsersList.length,
  };
}

// ==================== SEED DATA ====================

export async function seedTerrazzasBuilder() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Verificar se já existe
  const existing = await getBuilderByCode("TERRAZZAS-2026");
  if (existing) {
    return existing.id;
  }
  
  // Criar Construtora Terrazzas
  const builderId = await createBuilder({
    code: "TERRAZZAS-2026",
    name: "Construtora Terrazzas",
    email: "contato@terrazzas.com.br",
    status: "active",
    plan: "enterprise",
    maxDevelopments: 50,
    maxUnits: 1000,
  });
  
  // Criar log de auditoria
  await createAuditLog({
    builderId,
    action: "builder.created",
    entityType: "builder",
    entityId: builderId,
    newValues: { code: "TERRAZZAS-2026", name: "Construtora Terrazzas" },
  });
  
  return builderId;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  return result[0] || null;
}
