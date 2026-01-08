import { pgTable, serial, integer, varchar, text, timestamp, boolean, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/**
 * Enums
 */
export const userRoleEnum = pgEnum("user_role", ["master", "manager", "technician", "owner", "builder"]);
export const approvalStatusEnum = pgEnum("approval_status", ["pending", "approved", "rejected"]);

/**
 * Tabela de roles de usuários
 */
export const userRoles = pgTable("user_roles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  role: userRoleEnum("role").notNull(),
  assignedBy: integer("assigned_by"),
  assignedAt: timestamp("assigned_at").defaultNow(),
  isActive: boolean("is_active").default(true),
});

/**
 * Tabela de aprovação de gestores
 */
export const managerApprovals = pgTable("manager_approvals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  requestedRole: userRoleEnum("requested_role").notNull(),
  status: approvalStatusEnum("status").default("pending"),
  requestedAt: timestamp("requested_at").defaultNow(),
  reviewedBy: integer("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  rejectionReason: text("rejection_reason"),
});

/**
 * Tabela de log de acesso
 */
export const accessLogs = pgTable("access_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  action: varchar("action", { length: 100 }).notNull(),
  resource: varchar("resource", { length: 100 }),
  resourceId: integer("resource_id"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  details: jsonb("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

/**
 * Relations
 */
export const userRolesRelations = relations(userRoles, ({ one }) => ({
  assignedByUser: one(userRoles, {
    fields: [userRoles.assignedBy],
    references: [userRoles.userId],
  }),
}));

export const managerApprovalsRelations = relations(managerApprovals, ({ one }) => ({
  reviewedByUser: one(userRoles, {
    fields: [managerApprovals.reviewedBy],
    references: [userRoles.userId],
  }),
}));

/**
 * Types
 */
export type UserRole = typeof userRoles.$inferSelect;
export type NewUserRole = typeof userRoles.$inferInsert;

export type ManagerApproval = typeof managerApprovals.$inferSelect;
export type NewManagerApproval = typeof managerApprovals.$inferInsert;

export type AccessLog = typeof accessLogs.$inferSelect;
export type NewAccessLog = typeof accessLogs.$inferInsert;
