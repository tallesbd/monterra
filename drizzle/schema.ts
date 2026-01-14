import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "technician"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Properties (Imóveis/Unidades)
 */
export const properties = mysqlTable("properties", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  building: varchar("building", { length: 255 }),
  unit: varchar("unit", { length: 100 }),
  area: decimal("area", { precision: 10, scale: 2 }),
  address: text("address"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Property = typeof properties.$inferSelect;
export type InsertProperty = typeof properties.$inferInsert;

/**
 * Tickets de Assistência Técnica
 */
export const tickets = mysqlTable("tickets", {
  id: int("id").autoincrement().primaryKey(),
  localId: varchar("localId", { length: 64 }), // ID local para sincronização offline
  userId: int("userId").notNull(),
  propertyId: int("propertyId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium").notNull(),
  status: mysqlEnum("status", ["open", "in_progress", "waiting_approval", "resolved", "closed"]).default("open").notNull(),
  technicianId: int("technicianId"),
  technicianName: varchar("technicianName", { length: 255 }),
  resolution: text("resolution"),
  rating: int("rating"),
  ratingComment: text("ratingComment"),
  photos: json("photos").$type<string[]>(),
  scheduledDate: timestamp("scheduledDate"),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = typeof tickets.$inferInsert;

/**
 * Timeline de eventos do ticket
 */
export const ticketEvents = mysqlTable("ticket_events", {
  id: int("id").autoincrement().primaryKey(),
  ticketId: int("ticketId").notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  userId: int("userId"),
  userName: varchar("userName", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TicketEvent = typeof ticketEvents.$inferSelect;
export type InsertTicketEvent = typeof ticketEvents.$inferInsert;

/**
 * Patologias e Vícios Construtivos
 */
export const pathologies = mysqlTable("pathologies", {
  id: int("id").autoincrement().primaryKey(),
  localId: varchar("localId", { length: 64 }),
  userId: int("userId").notNull(),
  propertyId: int("propertyId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 255 }),
  category: varchar("category", { length: 100 }),
  severity: mysqlEnum("severity", ["low", "moderate", "severe", "critical"]).default("moderate").notNull(),
  status: mysqlEnum("status", ["identified", "under_analysis", "in_repair", "resolved", "monitoring"]).default("identified").notNull(),
  photos: json("photos").$type<string[]>(),
  gpsLatitude: decimal("gpsLatitude", { precision: 10, scale: 8 }),
  gpsLongitude: decimal("gpsLongitude", { precision: 11, scale: 8 }),
  warrantyRelated: boolean("warrantyRelated").default(false),
  repairRecommendation: text("repairRecommendation"),
  technicalReport: text("technicalReport"),
  identifiedAt: timestamp("identifiedAt").defaultNow().notNull(),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type Pathology = typeof pathologies.$inferSelect;
export type InsertPathology = typeof pathologies.$inferInsert;

/**
 * Registros As-Built
 */
export const asbuiltRecords = mysqlTable("asbuilt_records", {
  id: int("id").autoincrement().primaryKey(),
  localId: varchar("localId", { length: 64 }),
  userId: int("userId").notNull(),
  propertyId: int("propertyId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["hydraulic", "electrical", "structural", "finishing", "hvac", "other"]).notNull(),
  location: varchar("location", { length: 255 }),
  component: varchar("component", { length: 255 }),
  photos: json("photos").$type<string[]>(),
  documents: json("documents").$type<string[]>(),
  gpsLatitude: decimal("gpsLatitude", { precision: 10, scale: 8 }),
  gpsLongitude: decimal("gpsLongitude", { precision: 11, scale: 8 }),
  technicianSignature: text("technicianSignature"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type AsbuiltRecord = typeof asbuiltRecords.$inferSelect;
export type InsertAsbuiltRecord = typeof asbuiltRecords.$inferInsert;

/**
 * Manutenções
 */
export const maintenances = mysqlTable("maintenances", {
  id: int("id").autoincrement().primaryKey(),
  localId: varchar("localId", { length: 64 }),
  userId: int("userId").notNull(),
  propertyId: int("propertyId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["preventive", "corrective", "predictive"]).notNull(),
  category: varchar("category", { length: 100 }),
  component: varchar("component", { length: 255 }),
  status: mysqlEnum("status", ["scheduled", "in_progress", "completed", "overdue", "cancelled"]).default("scheduled").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high"]).default("medium").notNull(),
  scheduledDate: timestamp("scheduledDate").notNull(),
  completedDate: timestamp("completedDate"),
  technicianId: int("technicianId"),
  technicianName: varchar("technicianName", { length: 255 }),
  notes: text("notes"),
  photos: json("photos").$type<string[]>(),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type Maintenance = typeof maintenances.$inferSelect;
export type InsertMaintenance = typeof maintenances.$inferInsert;

/**
 * Execuções de Checklist
 */
export const checklistExecutions = mysqlTable("checklist_executions", {
  id: int("id").autoincrement().primaryKey(),
  localId: varchar("localId", { length: 64 }),
  userId: int("userId").notNull(),
  propertyId: int("propertyId"),
  templateId: varchar("templateId", { length: 64 }).notNull(),
  templateName: varchar("templateName", { length: 255 }).notNull(),
  unit: varchar("unit", { length: 100 }),
  status: mysqlEnum("status", ["in_progress", "completed", "cancelled"]).default("in_progress").notNull(),
  items: json("items").$type<any[]>(),
  responses: json("responses").$type<Record<string, any>>(),
  signature: text("signature"),
  observations: text("observations"),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type ChecklistExecution = typeof checklistExecutions.$inferSelect;
export type InsertChecklistExecution = typeof checklistExecutions.$inferInsert;

/**
 * Dossiê Jurídico - Eventos
 */
export const dossierEvents = mysqlTable("dossier_events", {
  id: int("id").autoincrement().primaryKey(),
  localId: varchar("localId", { length: 64 }),
  userId: int("userId").notNull(),
  propertyId: int("propertyId"),
  type: mysqlEnum("type", ["ticket", "maintenance", "pathology", "asbuilt", "document", "communication"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  relatedId: int("relatedId"),
  relatedType: varchar("relatedType", { length: 50 }),
  hash: varchar("hash", { length: 64 }),
  documents: json("documents").$type<string[]>(),
  metadata: json("metadata").$type<Record<string, any>>(),
  eventDate: timestamp("eventDate").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type DossierEvent = typeof dossierEvents.$inferSelect;
export type InsertDossierEvent = typeof dossierEvents.$inferInsert;

/**
 * Fotos/Evidências com metadados
 */
export const photos = mysqlTable("photos", {
  id: int("id").autoincrement().primaryKey(),
  localId: varchar("localId", { length: 64 }),
  userId: int("userId").notNull(),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnailUrl"),
  category: varchar("category", { length: 50 }),
  relatedType: varchar("relatedType", { length: 50 }),
  relatedId: int("relatedId"),
  hash: varchar("hash", { length: 64 }),
  gpsLatitude: decimal("gpsLatitude", { precision: 10, scale: 8 }),
  gpsLongitude: decimal("gpsLongitude", { precision: 11, scale: 8 }),
  takenAt: timestamp("takenAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type Photo = typeof photos.$inferSelect;
export type InsertPhoto = typeof photos.$inferInsert;

/**
 * Fila de sincronização offline
 */
export const syncQueue = mysqlTable("sync_queue", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  operation: mysqlEnum("operation", ["create", "update", "delete"]).notNull(),
  entityType: varchar("entityType", { length: 50 }).notNull(),
  entityId: varchar("entityId", { length: 64 }).notNull(),
  data: json("data").$type<Record<string, any>>(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  retryCount: int("retryCount").default(0),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
});

export type SyncQueueItem = typeof syncQueue.$inferSelect;
export type InsertSyncQueueItem = typeof syncQueue.$inferInsert;


/**
 * Construtoras (Builders)
 */
export const builders = mysqlTable("builders", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(), // Ex: TERRAZZAS-2026
  name: varchar("name", { length: 255 }).notNull(),
  cnpj: varchar("cnpj", { length: 18 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 2 }),
  logoUrl: text("logoUrl"),
  primaryColor: varchar("primaryColor", { length: 7 }), // Hex color
  secondaryColor: varchar("secondaryColor", { length: 7 }),
  status: mysqlEnum("status", ["active", "inactive", "trial", "suspended"]).default("active").notNull(),
  plan: mysqlEnum("plan", ["starter", "professional", "enterprise"]).default("professional").notNull(),
  planExpiresAt: timestamp("planExpiresAt"),
  maxDevelopments: int("maxDevelopments").default(5),
  maxUnits: int("maxUnits").default(100),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Builder = typeof builders.$inferSelect;
export type InsertBuilder = typeof builders.$inferInsert;

/**
 * Empreendimentos (Developments)
 */
export const developments = mysqlTable("developments", {
  id: int("id").autoincrement().primaryKey(),
  builderId: int("builderId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }), // Código interno
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 2 }),
  zipCode: varchar("zipCode", { length: 10 }),
  type: mysqlEnum("type", ["residential", "commercial", "mixed", "industrial"]).default("residential").notNull(),
  totalUnits: int("totalUnits").default(0),
  totalBlocks: int("totalBlocks").default(1),
  deliveryDate: timestamp("deliveryDate"),
  warrantyEndDate: timestamp("warrantyEndDate"),
  status: mysqlEnum("status", ["planning", "construction", "delivered", "warranty", "post_warranty"]).default("construction").notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Development = typeof developments.$inferSelect;
export type InsertDevelopment = typeof developments.$inferInsert;

/**
 * Unidades (Units)
 */
export const units = mysqlTable("units", {
  id: int("id").autoincrement().primaryKey(),
  developmentId: int("developmentId").notNull(),
  number: varchar("number", { length: 50 }).notNull(), // Ex: 1502, Bloco A - 304
  block: varchar("block", { length: 50 }),
  floor: int("floor"),
  type: mysqlEnum("type", ["apartment", "house", "studio", "penthouse", "commercial", "parking"]).default("apartment").notNull(),
  area: decimal("area", { precision: 10, scale: 2 }),
  bedrooms: int("bedrooms"),
  bathrooms: int("bathrooms"),
  parkingSpaces: int("parkingSpaces"),
  ownerId: int("ownerId"), // Referência ao usuário proprietário
  ownerName: varchar("ownerName", { length: 255 }),
  ownerEmail: varchar("ownerEmail", { length: 320 }),
  ownerPhone: varchar("ownerPhone", { length: 20 }),
  ownerCpf: varchar("ownerCpf", { length: 14 }),
  deliveryDate: timestamp("deliveryDate"),
  warrantyEndDate: timestamp("warrantyEndDate"),
  status: mysqlEnum("status", ["available", "sold", "delivered", "occupied"]).default("available").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Unit = typeof units.$inferSelect;
export type InsertUnit = typeof units.$inferInsert;

/**
 * Solicitações de Acesso (Access Requests)
 */
export const accessRequests = mysqlTable("access_requests", {
  id: int("id").autoincrement().primaryKey(),
  builderId: int("builderId").notNull(),
  developmentId: int("developmentId"),
  unitId: int("unitId"),
  unitNumber: varchar("unitNumber", { length: 50 }),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  cpf: varchar("cpf", { length: 14 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  requestedRole: mysqlEnum("requestedRole", ["owner", "tenant", "manager", "technician"]).default("owner").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "expired"]).default("pending").notNull(),
  reviewedBy: int("reviewedBy"),
  reviewedAt: timestamp("reviewedAt"),
  rejectionReason: text("rejectionReason"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AccessRequest = typeof accessRequests.$inferSelect;
export type InsertAccessRequest = typeof accessRequests.$inferInsert;

/**
 * Usuários de Construtora (Builder Users)
 */
export const builderUsers = mysqlTable("builder_users", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  builderId: int("builderId").notNull(),
  role: mysqlEnum("role", ["developer", "admin", "manager", "technician", "viewer"]).default("viewer").notNull(),
  permissions: json("permissions").$type<string[]>(),
  isActive: boolean("isActive").default(true).notNull(),
  invitedBy: int("invitedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BuilderUser = typeof builderUsers.$inferSelect;
export type InsertBuilderUser = typeof builderUsers.$inferInsert;

/**
 * Logs de Auditoria (Audit Logs)
 */
export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  builderId: int("builderId"),
  action: varchar("action", { length: 100 }).notNull(), // Ex: user.login, ticket.create, access.approve
  entityType: varchar("entityType", { length: 50 }), // Ex: user, ticket, development
  entityId: int("entityId"),
  oldValues: json("oldValues").$type<Record<string, any>>(),
  newValues: json("newValues").$type<Record<string, any>>(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  metadata: json("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

/**
 * Sessões de Usuário (User Sessions)
 */
export const userSessions = mysqlTable("user_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  deviceInfo: text("deviceInfo"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  isActive: boolean("isActive").default(true).notNull(),
  lastActivityAt: timestamp("lastActivityAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = typeof userSessions.$inferInsert;

/**
 * Configurações do Sistema (System Settings)
 */
export const systemSettings = mysqlTable("system_settings", {
  id: int("id").autoincrement().primaryKey(),
  builderId: int("builderId"), // null = configuração global
  key: varchar("key", { length: 100 }).notNull(),
  value: text("value"),
  type: mysqlEnum("type", ["string", "number", "boolean", "json"]).default("string").notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = typeof systemSettings.$inferInsert;
