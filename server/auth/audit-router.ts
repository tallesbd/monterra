import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";

/**
 * Middleware para verificar se usuário é master
 */
const masterOnly = protectedProcedure.use(async ({ ctx, next }) => {
  const isMaster = ctx.user.email === "master@manualdeluxe.com";
  
  if (!isMaster) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Apenas usuários master podem acessar logs de auditoria",
    });
  }
  
  return next({ ctx });
});

/**
 * Router de auditoria e logs
 */
export const auditRouter = router({
  /**
   * Listar logs de acesso
   */
  listLogs: masterOnly
    .input(
      z.object({
        userId: z.number().optional(),
        action: z.string().optional(),
        resource: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        limit: z.number().min(1).max(1000).optional().default(100),
        offset: z.number().min(0).optional().default(0),
      })
    )
    .query(async ({ input }) => {
      // TODO: Buscar do banco com filtros
      return {
        logs: [
          {
            id: 1,
            userId: 10,
            userName: "João Silva",
            action: "import.success",
            resource: "tickets",
            resourceId: 123,
            ipAddress: "192.168.1.100",
            userAgent: "Mozilla/5.0...",
            details: { total: 50, success: 48, errors: 2 },
            createdAt: new Date("2024-12-27T10:30:00Z"),
          },
          {
            id: 2,
            userId: 1,
            userName: "Master Admin",
            action: "approval.manager_approve",
            resource: "manager_approvals",
            resourceId: 5,
            ipAddress: "192.168.1.1",
            userAgent: "Mozilla/5.0...",
            details: { approvedUserId: 10, role: "manager" },
            createdAt: new Date("2024-12-27T09:15:00Z"),
          },
        ],
        total: 2,
        hasMore: false,
      };
    }),

  /**
   * Obter detalhes de um log específico
   */
  getLogDetails: masterOnly
    .input(z.object({ logId: z.number() }))
    .query(async ({ input }) => {
      // TODO: Buscar do banco
      return {
        id: input.logId,
        userId: 10,
        userName: "João Silva",
        userEmail: "joao@empresa.com",
        action: "import.success",
        resource: "tickets",
        resourceId: 123,
        ipAddress: "192.168.1.100",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        details: {
          total: 50,
          success: 48,
          errors: 2,
          duration_ms: 1234,
          filename: "tickets_import_2024-12-27.csv",
        },
        createdAt: new Date("2024-12-27T10:30:00Z"),
      };
    }),

  /**
   * Exportar logs em CSV
   */
  exportLogs: masterOnly
    .input(
      z.object({
        userId: z.number().optional(),
        action: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      // TODO: Buscar do banco e gerar CSV
      const csv = `ID,Data/Hora,Usuário,Ação,Recurso,IP,Detalhes
1,2024-12-27 10:30:00,João Silva,import.success,tickets,192.168.1.100,"50 registros, 48 sucesso"
2,2024-12-27 09:15:00,Master Admin,approval.manager_approve,manager_approvals,192.168.1.1,"Aprovado: João Silva"`;

      return {
        filename: `audit_logs_${new Date().toISOString().split("T")[0]}.csv`,
        content: csv,
        mimeType: "text/csv",
      };
    }),

  /**
   * Estatísticas de auditoria
   */
  getStats: masterOnly
    .input(
      z.object({
        period: z.enum(["today", "week", "month", "year"]).optional().default("month"),
      })
    )
    .query(async ({ input }) => {
      // TODO: Calcular do banco
      return {
        period: input.period,
        totalLogs: 1543,
        uniqueUsers: 45,
        topActions: [
          { action: "ticket.create", count: 523 },
          { action: "import.success", count: 12 },
          { action: "approval.manager_approve", count: 8 },
          { action: "ticket.update", count: 234 },
          { action: "pathology.create", count: 89 },
        ],
        topUsers: [
          { userId: 10, userName: "João Silva", actionCount: 234 },
          { userId: 15, userName: "Maria Santos", actionCount: 189 },
          { userId: 8, userName: "Carlos Oliveira", actionCount: 156 },
        ],
        activityByHour: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          count: Math.floor(Math.random() * 100),
        })),
      };
    }),

  /**
   * Ações recentes do usuário
   */
  myRecentActions: protectedProcedure
    .input(z.object({ limit: z.number().optional().default(20) }))
    .query(async ({ ctx, input }) => {
      // TODO: Buscar do banco
      return {
        actions: [
          {
            id: 100,
            action: "ticket.create",
            resource: "tickets",
            resourceId: 456,
            createdAt: new Date("2024-12-27T14:00:00Z"),
            details: { title: "Vazamento no banheiro" },
          },
          {
            id: 99,
            action: "import.preview",
            resource: "tickets",
            createdAt: new Date("2024-12-27T13:45:00Z"),
            details: { total: 10, valid: 10 },
          },
        ],
        total: 2,
      };
    }),
});
