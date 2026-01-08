import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";

/**
 * Middleware para verificar se usuário é master
 */
const masterOnly = protectedProcedure.use(async ({ ctx, next }) => {
  // TODO: Verificar no banco se usuário tem role master
  // Por enquanto, simula verificação
  const isMaster = ctx.user.email === "master@manualdeluxe.com";
  
  if (!isMaster) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Apenas usuários master podem acessar este recurso",
    });
  }
  
  return next({ ctx });
});

/**
 * Router de permissões e gestão de usuários
 */
export const permissionsRouter = router({
  /**
   * Listar gestores pendentes de aprovação
   */
  listPendingManagers: masterOnly
    .input(z.object({ limit: z.number().optional().default(50) }).optional())
    .query(async ({ input }) => {
      // TODO: Buscar do banco
      return {
        pending: [
          {
            id: 1,
            userId: 10,
            userName: "João Silva",
            userEmail: "joao.silva@empresa.com",
            requestedRole: "manager",
            requestedAt: new Date("2024-12-20T10:00:00Z"),
          },
          {
            id: 2,
            userId: 11,
            userName: "Maria Santos",
            userEmail: "maria.santos@empresa.com",
            requestedRole: "manager",
            requestedAt: new Date("2024-12-22T14:30:00Z"),
          },
        ],
        total: 2,
      };
    }),

  /**
   * Aprovar gestor
   */
  approveManager: masterOnly
    .input(
      z.object({
        approvalId: z.number(),
        userId: z.number(),
        role: z.enum(["manager", "technician", "builder"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Atualizar no banco
      // 1. Atualizar manager_approvals: status = 'approved', reviewed_by = ctx.user.id, reviewed_at = NOW()
      // 2. Inserir em user_roles: user_id, role, assigned_by = ctx.user.id
      // 3. Registrar log de acesso

      return {
        success: true,
        message: `Gestor aprovado com sucesso. Role "${input.role}" atribuída.`,
      };
    }),

  /**
   * Rejeitar gestor
   */
  rejectManager: masterOnly
    .input(
      z.object({
        approvalId: z.number(),
        userId: z.number(),
        reason: z.string().min(10, "Motivo deve ter no mínimo 10 caracteres"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Atualizar no banco
      // 1. Atualizar manager_approvals: status = 'rejected', reviewed_by = ctx.user.id, reviewed_at = NOW(), rejection_reason
      // 2. Registrar log de acesso

      return {
        success: true,
        message: "Solicitação rejeitada com sucesso.",
      };
    }),

  /**
   * Solicitar aprovação como gestor
   */
  requestManagerRole: protectedProcedure
    .input(
      z.object({
        role: z.enum(["manager", "technician", "builder"]),
        justification: z.string().min(20, "Justificativa deve ter no mínimo 20 caracteres"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Inserir no banco
      // 1. Verificar se já existe solicitação pendente
      // 2. Inserir em manager_approvals: user_id = ctx.user.id, requested_role, status = 'pending'
      // 3. Registrar log de acesso

      return {
        success: true,
        message: "Solicitação enviada para aprovação do administrador master.",
        approvalId: 123, // ID da solicitação criada
      };
    }),

  /**
   * Listar roles do usuário atual
   */
  myRoles: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Buscar do banco
    return {
      roles: ["owner"], // Exemplo
      isMaster: ctx.user.email === "master@manualdeluxe.com",
      isManager: false,
      isTechnician: false,
    };
  }),

  /**
   * Listar todos os gestores aprovados
   */
  listApprovedManagers: masterOnly
    .input(
      z
        .object({
          role: z.enum(["manager", "technician", "builder", "all"]).optional().default("all"),
          limit: z.number().optional().default(100),
        })
        .optional()
    )
    .query(async ({ input }) => {
      // TODO: Buscar do banco
      return {
        managers: [
          {
            id: 1,
            userId: 5,
            userName: "Carlos Oliveira",
            userEmail: "carlos@empresa.com",
            role: "manager",
            assignedAt: new Date("2024-11-15T10:00:00Z"),
            assignedBy: "Master Admin",
            isActive: true,
          },
          {
            id: 2,
            userId: 8,
            userName: "Ana Costa",
            userEmail: "ana@empresa.com",
            role: "technician",
            assignedAt: new Date("2024-12-01T14:00:00Z"),
            assignedBy: "Master Admin",
            isActive: true,
          },
        ],
        total: 2,
      };
    }),

  /**
   * Revogar role de um usuário
   */
  revokeRole: masterOnly
    .input(
      z.object({
        userRoleId: z.number(),
        reason: z.string().min(10, "Motivo deve ter no mínimo 10 caracteres"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Atualizar no banco
      // 1. Atualizar user_roles: is_active = false
      // 2. Registrar log de acesso com motivo

      return {
        success: true,
        message: "Permissão revogada com sucesso.",
      };
    }),

  /**
   * Estatísticas de gestão
   */
  getStats: masterOnly.query(async () => {
    // TODO: Buscar do banco
    return {
      totalUsers: 150,
      totalManagers: 12,
      totalTechnicians: 25,
      pendingApprovals: 2,
      recentApprovals: 5,
      recentRejections: 1,
    };
  }),
});
