import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { PLAN_DEFINITIONS } from "./schema";

/**
 * Helper para calcular data de fim do trial (30 dias)
 */
function getTrialEndDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date;
}

/**
 * Helper para calcular data de fim do período
 */
function getPeriodEndDate(billingCycle: "monthly" | "annual"): Date {
  const date = new Date();
  if (billingCycle === "monthly") {
    date.setMonth(date.getMonth() + 1);
  } else {
    date.setFullYear(date.getFullYear() + 1);
  }
  return date;
}

/**
 * Router de assinaturas e planos
 */
export const subscriptionsRouter = router({
  /**
   * Listar todos os planos disponíveis
   */
  listPlans: publicProcedure.query(async () => {
    return {
      plans: [
        {
          id: 1,
          ...PLAN_DEFINITIONS.starter,
          earlyBirdDiscount: 20, // 20% para os 10 primeiros
        },
        {
          id: 2,
          ...PLAN_DEFINITIONS.professional,
          earlyBirdDiscount: 25, // 25% para os 10 primeiros
        },
        {
          id: 3,
          ...PLAN_DEFINITIONS.enterprise,
          earlyBirdDiscount: 30, // 30% para os 10 primeiros
        },
      ],
    };
  }),

  /**
   * Obter detalhes de um plano específico
   */
  getPlan: publicProcedure
    .input(z.object({ planId: z.number() }))
    .query(async ({ input }) => {
      const planTypes = ["starter", "professional", "enterprise"] as const;
      const planType = planTypes[input.planId - 1];
      
      if (!planType) {
        throw new Error("Plano não encontrado");
      }

      return {
        plan: {
          id: input.planId,
          ...PLAN_DEFINITIONS[planType],
        },
      };
    }),

  /**
   * Obter assinatura atual do usuário
   */
  mySubscription: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Buscar do banco
    const now = new Date();
    const trialEnd = getTrialEndDate();
    
    return {
      subscription: {
        id: 1,
        userId: ctx.user.id,
        planId: 1,
        planName: "Starter",
        status: "trial",
        billingCycle: "monthly",
        currentPeriodStart: now,
        currentPeriodEnd: trialEnd,
        trialEndsAt: trialEnd,
        daysRemaining: 30,
        isEarlyBird: false,
        earlyBirdDiscount: 0,
      },
    };
  }),

  /**
   * Iniciar trial gratuito de 30 dias
   */
  startTrial: protectedProcedure
    .input(
      z.object({
        planId: z.number(),
        billingCycle: z.enum(["monthly", "annual"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Inserir no banco
      const now = new Date();
      const trialEnd = getTrialEndDate();

      return {
        success: true,
        message: "Trial de 30 dias ativado com sucesso!",
        subscription: {
          id: 1,
          userId: ctx.user.id,
          planId: input.planId,
          status: "trial",
          billingCycle: input.billingCycle,
          currentPeriodStart: now,
          currentPeriodEnd: trialEnd,
          trialEndsAt: trialEnd,
        },
      };
    }),

  /**
   * Fazer upgrade/downgrade de plano
   */
  changePlan: protectedProcedure
    .input(
      z.object({
        newPlanId: z.number(),
        billingCycle: z.enum(["monthly", "annual"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Atualizar no banco
      return {
        success: true,
        message: "Plano alterado com sucesso!",
        subscription: {
          planId: input.newPlanId,
          billingCycle: input.billingCycle,
        },
      };
    }),

  /**
   * Cancelar assinatura
   */
  cancelSubscription: protectedProcedure
    .input(
      z.object({
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Atualizar no banco
      return {
        success: true,
        message: "Assinatura cancelada. Você ainda pode usar até o fim do período pago.",
        canceledAt: new Date(),
      };
    }),

  /**
   * Aplicar cupom de desconto
   */
  applyCoupon: protectedProcedure
    .input(
      z.object({
        code: z.string().toUpperCase(),
      })
    )
    .mutation(async ({ input }) => {
      // TODO: Validar e aplicar cupom
      // Cupons especiais para os 10 primeiros
      if (input.code === "EARLYBIRD10") {
        return {
          success: true,
          discount: 30,
          message: "Cupom aplicado! 30% de desconto para os 10 primeiros clientes!",
        };
      }

      return {
        success: false,
        message: "Cupom inválido ou expirado",
      };
    }),

  /**
   * Verificar se usuário tem acesso a feature
   */
  hasFeature: protectedProcedure
    .input(
      z.object({
        feature: z.enum([
          "custom_branding",
          "priority_support",
          "advanced_reports",
          "bulk_import",
          "api_access",
        ]),
      })
    )
    .query(async ({ input, ctx }) => {
      // TODO: Buscar do banco e verificar plano
      // Por enquanto, simula baseado no plano
      const hasAccess = input.feature === "bulk_import"; // Exemplo

      return {
        hasAccess,
        planRequired: hasAccess ? null : "professional",
      };
    }),

  /**
   * Obter estatísticas de uso
   */
  getUsageStats: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Buscar do banco
    return {
      stats: {
        users: { current: 2, limit: 3 },
        properties: { current: 5, limit: 10 },
        tickets: { current: 45, limit: 100 },
        storage: { current: 150, limit: 1000 }, // MB
      },
    };
  }),

  /**
   * Verificar se é early bird (10 primeiros)
   */
  checkEarlyBird: publicProcedure.query(async () => {
    // TODO: Contar assinaturas ativas
    const activeSubscriptions = 3; // Exemplo
    const isEarlyBird = activeSubscriptions < 10;

    return {
      isEarlyBird,
      spotsRemaining: isEarlyBird ? 10 - activeSubscriptions : 0,
      discount: isEarlyBird ? 30 : 0,
    };
  }),
});
