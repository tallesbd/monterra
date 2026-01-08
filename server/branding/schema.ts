import { pgTable, serial, integer, varchar, text, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";

/**
 * Tabela de personalização de marca por organização
 */
export const brandCustomization = pgTable("brand_customization", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().unique(),
  
  // Logo
  logoUrl: text("logo_url"),
  logoWidth: integer("logo_width").default(120),
  faviconUrl: text("favicon_url"),
  
  // Cores
  primaryColor: varchar("primary_color", { length: 7 }).default("#0a7ea4"),
  secondaryColor: varchar("secondary_color", { length: 7 }).default("#6366f1"),
  accentColor: varchar("accent_color", { length: 7 }).default("#22c55e"),
  backgroundColor: varchar("background_color", { length: 7 }).default("#ffffff"),
  surfaceColor: varchar("surface_color", { length: 7 }).default("#f5f5f5"),
  textColor: varchar("text_color", { length: 7 }).default("#11181C"),
  mutedColor: varchar("muted_color", { length: 7 }).default("#687076"),
  
  // Tipografia
  fontFamily: varchar("font_family", { length: 100 }).default("Inter"),
  headingFontFamily: varchar("heading_font_family", { length: 100 }),
  
  // Informações da empresa
  companyName: varchar("company_name", { length: 200 }),
  companySlogan: text("company_slogan"),
  supportEmail: varchar("support_email", { length: 200 }),
  supportPhone: varchar("support_phone", { length: 50 }),
  websiteUrl: text("website_url"),
  
  // Configurações adicionais
  customCss: text("custom_css"),
  metadata: jsonb("metadata"),
  
  // Status
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/**
 * Types
 */
export type BrandCustomization = typeof brandCustomization.$inferSelect;
export type NewBrandCustomization = typeof brandCustomization.$inferInsert;

/**
 * Paleta de cores padrão
 */
export const DEFAULT_BRAND_COLORS = {
  primary: "#0a7ea4",
  secondary: "#6366f1",
  accent: "#22c55e",
  background: "#ffffff",
  surface: "#f5f5f5",
  text: "#11181C",
  muted: "#687076",
  success: "#22c55e",
  warning: "#f59e0b",
  error: "#ef4444",
};

/**
 * Fontes disponíveis (Google Fonts)
 */
export const AVAILABLE_FONTS = [
  { name: "Inter", value: "Inter" },
  { name: "Roboto", value: "Roboto" },
  { name: "Open Sans", value: "Open Sans" },
  { name: "Montserrat", value: "Montserrat" },
  { name: "Poppins", value: "Poppins" },
  { name: "Lato", value: "Lato" },
  { name: "Source Sans Pro", value: "Source Sans Pro" },
  { name: "Nunito", value: "Nunito" },
  { name: "Raleway", value: "Raleway" },
  { name: "Work Sans", value: "Work Sans" },
];

/**
 * Presets de cores
 */
export const COLOR_PRESETS = [
  {
    name: "Manual Deluxe (Padrão)",
    primary: "#0a7ea4",
    secondary: "#6366f1",
    accent: "#22c55e",
  },
  {
    name: "Corporativo Azul",
    primary: "#1e40af",
    secondary: "#3b82f6",
    accent: "#06b6d4",
  },
  {
    name: "Elegante Dourado",
    primary: "#b45309",
    secondary: "#d97706",
    accent: "#fbbf24",
  },
  {
    name: "Verde Sustentável",
    primary: "#166534",
    secondary: "#22c55e",
    accent: "#84cc16",
  },
  {
    name: "Roxo Premium",
    primary: "#7c3aed",
    secondary: "#a855f7",
    accent: "#ec4899",
  },
  {
    name: "Vermelho Moderno",
    primary: "#dc2626",
    secondary: "#f43f5e",
    accent: "#fb923c",
  },
];
