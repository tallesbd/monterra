import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { validateCSV, separateResults, generateErrorCSV } from "./parser";
import type { ImportResult } from "./schemas";
import { logAccess, LogActions } from "../auth/logging-middleware";
import * as db from "../db";

/**
 * Router de importação de dados
 */
export const importRouter = router({
  /**
   * Preview de importação (dry-run)
   * Valida o arquivo sem salvar no banco
   */
  previewTickets: publicProcedure
    .input(
      z.object({
        csvContent: z.string().min(1, "Arquivo CSV vazio"),
      })
    )
    .mutation(async ({ input }) => {
      const startTime = Date.now();

      // Valida todas as linhas
      const results = validateCSV(input.csvContent);
      const { valid, invalid } = separateResults(results);

      const duration = Date.now() - startTime;

      return {
        total: results.length,
        valid: valid.length,
        invalid: invalid.length,
        duration_ms: duration,
        validRecords: valid.map((v) => v.data),
        invalidRecords: invalid,
        errorCSV: invalid.length > 0 ? generateErrorCSV(invalid) : null,
      };
    }),

  /**
   * Importação real de tickets
   * Salva os dados válidos no banco
   */
  importTickets: protectedProcedure
    .input(
      z.object({
        csvContent: z.string().min(1, "Arquivo CSV vazio"),
        dryRun: z.boolean().optional().default(false),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const startTime = Date.now();

      // Valida todas as linhas
      const results = validateCSV(input.csvContent);
      const { valid, invalid } = separateResults(results);

      // Se for dry-run, retorna apenas preview
      if (input.dryRun) {
        return {
          total: results.length,
          success: 0,
          warnings: 0,
          errors: invalid.length,
          duration_ms: Date.now() - startTime,
          dryRun: true,
          details: {
            successful_records: [],
            warning_records: [],
            error_records: invalid,
          },
        };
      }

      // Registrar início da importação
      await logAccess({
        userId: ctx.user.id,
        action: LogActions.IMPORT_START,
        resource: "tickets",
        details: { total: valid.length, dryRun: input.dryRun },
      });

      // Importa em lotes de 100
      const BATCH_SIZE = 100;
      const successful: any[] = [];
      const warnings: any[] = [];
      const errors: any[] = [...invalid];

      try {
        // Processa em lotes
        for (let i = 0; i < valid.length; i += BATCH_SIZE) {
          const batch = valid.slice(i, i + BATCH_SIZE);

          // Inserir no banco de dados
          for (const item of batch) {
            try {
              // Criar ticket no banco
              const ticketId = await db.createTicket({
                title: item.data.title,
                description: item.data.description || "",
                category: item.data.category,
                priority: item.data.priority.toLowerCase() as "low" | "medium" | "high" | "urgent",
                userId: ctx.user.id,
                syncedAt: new Date(),
              });

              successful.push({
                line: item.line,
                data: item.data,
                ticketId,
              });
            } catch (error: any) {
              errors.push({
                line: item.line,
                data: item.data,
                errors: [{ field: "database", message: error.message }],
              });
            }
          }
        }

        const result: ImportResult = {
          total: results.length,
          success: successful.length,
          warnings: warnings.length,
          errors: errors.length,
          duration_ms: Date.now() - startTime,
          details: {
            successful_records: successful,
            warning_records: warnings,
            error_records: errors,
          },
        };

        // Registrar sucesso
        await logAccess({
          userId: ctx.user.id,
          action: LogActions.IMPORT_SUCCESS,
          resource: "tickets",
          details: {
            total: result.total,
            success: result.success,
            errors: result.errors,
            duration_ms: result.duration_ms,
          },
        });

        return result;
      } catch (error: any) {
        // Registrar falha
        await logAccess({
          userId: ctx.user.id,
          action: LogActions.IMPORT_FAIL,
          resource: "tickets",
          details: { error: error.message },
        });

        // Rollback em caso de erro crítico
        throw new Error(`Erro crítico na importação: ${error.message}`);
      }
    }),

  /**
   * Download de template CSV
   */
  getTemplate: publicProcedure.query(() => {
    const template = `title,description,status,priority,category,property_unit,technician_email,created_at,scheduled_at
Vazamento no banheiro,Torneira pingando constantemente,OPEN,HIGH,Hidráulica,1504,joao@at.com,2024-12-27T10:00:00Z,2024-12-28T14:00:00Z
Ar-condicionado com defeito,Não liga após queda de energia,IN_PROGRESS,MEDIUM,Climatização,1505,maria@at.com,2024-12-26T14:30:00Z,2024-12-27T10:00:00Z
Pintura descascando,Parede da sala com pintura descascando,OPEN,LOW,Pintura,1506,,2024-12-25T09:00:00Z,`;

    return {
      filename: "template_importacao_tickets.csv",
      content: template,
      mimeType: "text/csv",
    };
  }),

  /**
   * Estatísticas de importações
   */
  getStats: publicProcedure.query(async () => {
    // TODO: Buscar do banco de dados
    return {
      total_imports: 0,
      total_records: 0,
      success_rate: 0,
      last_import: null,
    };
  }),
});
