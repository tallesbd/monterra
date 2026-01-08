import type { ImportTicketInput, ValidationResult } from "./schemas";
import { importTicketSchema, normalizeStatus, normalizePriority, normalizeDate } from "./schemas";

/**
 * Interface para linha do CSV
 */
interface CSVRow {
  title: string;
  description?: string;
  status: string;
  priority: string;
  category: string;
  property_unit: string;
  technician_email?: string;
  created_at?: string;
  scheduled_at?: string;
}

/**
 * Parse CSV string para array de objetos
 * Usa split simples para compatibilidade sem dependências externas
 */
export function parseCSV(csvContent: string): CSVRow[] {
  const lines = csvContent.trim().split("\n");
  if (lines.length === 0) return [];

  // Primeira linha é o header
  const headers = lines[0].split(",").map((h) => h.trim());
  const rows: CSVRow[] = [];

  // Parse cada linha
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim());
    const row: any = {};

    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });

    rows.push(row as CSVRow);
  }

  return rows;
}

/**
 * Valida e normaliza uma linha do CSV
 */
export function validateRow(row: CSVRow, lineNumber: number): ValidationResult {
  try {
    // Normaliza valores antes da validação
    const normalized = {
      title: row.title?.trim(),
      description: row.description?.trim() || null,
      status: normalizeStatus(row.status || ""),
      priority: normalizePriority(row.priority || ""),
      category: row.category?.trim(),
      property_unit: row.property_unit?.trim(),
      technician_email: row.technician_email?.trim() || null,
      created_at: normalizeDate(row.created_at),
      scheduled_at: normalizeDate(row.scheduled_at),
    };

    // Valida com Zod
    const validated = importTicketSchema.parse(normalized);

    return {
      line: lineNumber,
      valid: true,
      data: validated,
    };
  } catch (error: any) {
    // Extrai erros do Zod
    const errors = error.errors?.map((err: any) => ({
      field: err.path.join("."),
      message: err.message,
    })) || [{ field: "unknown", message: error.message }];

    return {
      line: lineNumber,
      valid: false,
      errors,
    };
  }
}

/**
 * Valida todas as linhas do CSV
 */
export function validateCSV(csvContent: string): ValidationResult[] {
  const rows = parseCSV(csvContent);
  return rows.map((row, index) => validateRow(row, index + 2)); // +2 porque linha 1 é header e index começa em 0
}

/**
 * Separa resultados válidos e inválidos
 */
export function separateResults(results: ValidationResult[]): {
  valid: Array<{ line: number; data: ImportTicketInput }>;
  invalid: Array<{ line: number; errors: Array<{ field: string; message: string }> }>;
} {
  const valid: Array<{ line: number; data: ImportTicketInput }> = [];
  const invalid: Array<{ line: number; errors: Array<{ field: string; message: string }> }> = [];

  results.forEach((result) => {
    if (result.valid && result.data) {
      valid.push({ line: result.line, data: result.data });
    } else if (result.errors) {
      invalid.push({ line: result.line, errors: result.errors });
    }
  });

  return { valid, invalid };
}

/**
 * Gera CSV de erros para download
 */
export function generateErrorCSV(
  invalid: Array<{ line: number; errors: Array<{ field: string; message: string }> }>
): string {
  const header = "Linha,Campo,Erro\n";
  const rows = invalid.map((item) => {
    return item.errors
      .map((err) => `${item.line},"${err.field}","${err.message}"`)
      .join("\n");
  });
  return header + rows.join("\n");
}
