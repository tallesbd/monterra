import { z } from "zod";

/**
 * Schema de validação para importação de tickets
 */
export const importTicketSchema = z.object({
  title: z
    .string()
    .min(5, "Título deve ter no mínimo 5 caracteres")
    .max(200, "Título deve ter no máximo 200 caracteres"),
  
  description: z
    .string()
    .optional()
    .nullable()
    .transform((val) => val || ""),
  
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"], {
    message: "Status deve ser: OPEN, IN_PROGRESS, RESOLVED ou CLOSED",
  }),
  
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"], {
    message: "Prioridade deve ser: LOW, MEDIUM, HIGH ou URGENT",
  }),
  
  category: z
    .string()
    .min(3, "Categoria deve ter no mínimo 3 caracteres")
    .max(100, "Categoria deve ter no máximo 100 caracteres"),
  
  property_unit: z
    .string()
    .min(1, "Número da unidade é obrigatório")
    .max(20, "Número da unidade deve ter no máximo 20 caracteres"),
  
  technician_email: z
    .string()
    .email("Email do técnico inválido")
    .optional()
    .nullable()
    .transform((val) => val || null),
  
  created_at: z
    .string()
    .datetime({ message: "Data deve estar no formato ISO 8601 (YYYY-MM-DDTHH:MM:SSZ)" })
    .optional()
    .nullable()
    .transform((val) => val || new Date().toISOString()),
  
  scheduled_at: z
    .string()
    .datetime({ message: "Data agendada deve estar no formato ISO 8601" })
    .optional()
    .nullable()
    .transform((val) => val || null),
});

export type ImportTicketInput = z.infer<typeof importTicketSchema>;

/**
 * Schema para resultado de validação de linha
 */
export const validationResultSchema = z.object({
  line: z.number(),
  valid: z.boolean(),
  data: z.any().optional(),
  errors: z.array(z.object({
    field: z.string(),
    message: z.string(),
  })).optional(),
});

export type ValidationResult = z.infer<typeof validationResultSchema>;

/**
 * Schema para resultado de importação
 */
export const importResultSchema = z.object({
  total: z.number(),
  success: z.number(),
  warnings: z.number(),
  errors: z.number(),
  duration_ms: z.number(),
  details: z.object({
    successful_records: z.array(z.any()),
    warning_records: z.array(z.object({
      line: z.number(),
      data: z.any(),
      warnings: z.array(z.string()),
    })),
    error_records: z.array(z.object({
      line: z.number(),
      data: z.any(),
      errors: z.array(z.object({
        field: z.string(),
        message: z.string(),
      })),
    })),
  }),
});

export type ImportResult = z.infer<typeof importResultSchema>;

/**
 * Normaliza status de diferentes formatos
 */
export function normalizeStatus(status: string): string {
  const normalized = status.toUpperCase().trim();
  const statusMap: Record<string, string> = {
    "ABERTO": "OPEN",
    "EM ANDAMENTO": "IN_PROGRESS",
    "EM_ANDAMENTO": "IN_PROGRESS",
    "ANDAMENTO": "IN_PROGRESS",
    "RESOLVIDO": "RESOLVED",
    "CONCLUÍDO": "RESOLVED",
    "CONCLUIDO": "RESOLVED",
    "FECHADO": "CLOSED",
  };
  return statusMap[normalized] || normalized;
}

/**
 * Normaliza prioridade de diferentes formatos
 */
export function normalizePriority(priority: string): string {
  const normalized = priority.toUpperCase().trim();
  const priorityMap: Record<string, string> = {
    "BAIXA": "LOW",
    "MÉDIA": "MEDIUM",
    "MEDIA": "MEDIUM",
    "ALTA": "HIGH",
    "URGENTE": "URGENT",
  };
  return priorityMap[normalized] || normalized;
}

/**
 * Normaliza data para formato ISO 8601
 */
export function normalizeDate(date: string | null | undefined): string | null {
  if (!date) return null;
  
  try {
    // Tenta parsear diferentes formatos
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) return null;
    return parsed.toISOString();
  } catch {
    return null;
  }
}
