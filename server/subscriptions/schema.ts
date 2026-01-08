import { pgTable, serial, integer, varchar, text, timestamp, boolean, decimal, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/**
 * Enums
 */
export const planTypeEnum = pgEnum("plan_type", ["starter", "professional", "enterprise"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["trial", "active", "canceled", "expired", "suspended"]);
export const billingCycleEnum = pgEnum("billing_cycle", ["monthly", "annual"]);

/**
 * Tabela de planos
 */
export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  type: planTypeEnum("type").notNull(),
  description: text("description"),
  priceMonthly: decimal("price_monthly", { precision: 10, scale: 2 }).notNull(),
  priceAnnual: decimal("price_annual", { precision: 10, scale: 2 }).notNull(),
  features: jsonb("features").notNull(), // Array de features
  maxUsers: integer("max_users").default(1),
  maxProperties: integer("max_properties").default(10),
  maxTickets: integer("max_tickets").default(100),
  hasCustomBranding: boolean("has_custom_branding").default(false),
  hasPrioritySupport: boolean("has_priority_support").default(false),
  hasAdvancedReports: boolean("has_advanced_reports").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

/**
 * Tabela de assinaturas
 */
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  organizationId: integer("organization_id"),
  planId: integer("plan_id").notNull(),
  status: subscriptionStatusEnum("status").default("trial"),
  billingCycle: billingCycleEnum("billing_cycle").notNull(),
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  trialEndsAt: timestamp("trial_ends_at"),
  canceledAt: timestamp("canceled_at"),
  isEarlyBird: boolean("is_early_bird").default(false), // 10 primeiros clientes
  earlyBirdDiscount: decimal("early_bird_discount", { precision: 5, scale: 2 }).default("0"), // Porcentagem
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/**
 * Tabela de histórico de pagamentos
 */
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  subscriptionId: integer("subscription_id").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("BRL"),
  status: varchar("status", { length: 50 }).notNull(), // pending, paid, failed, refunded
  paymentMethod: varchar("payment_method", { length: 50 }), // credit_card, boleto, pix
  stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }),
  paidAt: timestamp("paid_at"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

/**
 * Tabela de cupons de desconto
 */
export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: text("description"),
  discountPercent: decimal("discount_percent", { precision: 5, scale: 2 }),
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").default(0),
  validFrom: timestamp("valid_from").notNull(),
  validUntil: timestamp("valid_until").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

/**
 * Relations
 */
export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  plan: one(plans, {
    fields: [subscriptions.planId],
    references: [plans.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  subscription: one(subscriptions, {
    fields: [payments.subscriptionId],
    references: [subscriptions.id],
  }),
}));

/**
 * Types
 */
export type Plan = typeof plans.$inferSelect;
export type NewPlan = typeof plans.$inferInsert;

export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;

export type Coupon = typeof coupons.$inferSelect;
export type NewCoupon = typeof coupons.$inferInsert;

/**
 * Planos predefinidos
 */
export const PLAN_DEFINITIONS = {
  starter: {
    name: "Starter",
    type: "starter" as const,
    description: "Ideal para pequenas construtoras e síndicos iniciantes",
    priceMonthly: "99.00",
    priceAnnual: "990.00", // 2 meses grátis
    features: [
      "Até 3 usuários",
      "Até 10 imóveis",
      "Até 100 tickets/mês",
      "Suporte por email",
      "Relatórios básicos",
      "App mobile iOS e Android",
    ],
    maxUsers: 3,
    maxProperties: 10,
    maxTickets: 100,
    hasCustomBranding: false,
    hasPrioritySupport: false,
    hasAdvancedReports: false,
  },
  professional: {
    name: "Professional",
    type: "professional" as const,
    description: "Para construtoras em crescimento e síndicos profissionais",
    priceMonthly: "299.00",
    priceAnnual: "2990.00", // 2 meses grátis
    features: [
      "Até 15 usuários",
      "Até 50 imóveis",
      "Tickets ilimitados",
      "Suporte prioritário",
      "Relatórios avançados",
      "Personalização de marca",
      "Importação em massa",
      "API de integração",
    ],
    maxUsers: 15,
    maxProperties: 50,
    maxTickets: -1, // ilimitado
    hasCustomBranding: true,
    hasPrioritySupport: true,
    hasAdvancedReports: true,
  },
  enterprise: {
    name: "Enterprise",
    type: "enterprise" as const,
    description: "Solução completa para grandes construtoras e gestoras",
    priceMonthly: "999.00",
    priceAnnual: "9990.00", // 2 meses grátis
    features: [
      "Usuários ilimitados",
      "Imóveis ilimitados",
      "Tickets ilimitados",
      "Suporte dedicado 24/7",
      "Relatórios personalizados",
      "Personalização completa",
      "Importação em massa",
      "API de integração",
      "Treinamento da equipe",
      "Gerente de conta dedicado",
      "SLA garantido",
    ],
    maxUsers: -1, // ilimitado
    maxProperties: -1, // ilimitado
    maxTickets: -1, // ilimitado
    hasCustomBranding: true,
    hasPrioritySupport: true,
    hasAdvancedReports: true,
  },
} as const;
