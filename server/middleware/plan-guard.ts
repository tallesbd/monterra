import { TRPCError } from "@trpc/server";

/**
 * Definição de features por plano
 */
export const PLAN_FEATURES = {
  starter: {
    maxUnits: 50,
    maxUsers: 5,
    maxTicketsPerMonth: 100,
    features: [
      "tickets",
      "manuals",
      "basic_reports",
    ],
  },
  professional: {
    maxUnits: 200,
    maxUsers: 20,
    maxTicketsPerMonth: 500,
    features: [
      "tickets",
      "manuals",
      "basic_reports",
      "advanced_reports",
      "import_export",
      "pathology_registry",
      "maintenance_schedule",
      "api_access",
    ],
  },
  enterprise: {
    maxUnits: -1, // Ilimitado
    maxUsers: -1,
    maxTicketsPerMonth: -1,
    features: [
      "tickets",
      "manuals",
      "basic_reports",
      "advanced_reports",
      "import_export",
      "pathology_registry",
      "maintenance_schedule",
      "api_access",
      "custom_branding",
      "white_label",
      "priority_support",
      "sla_guarantee",
      "dedicated_account",
      "custom_integrations",
    ],
  },
} as const;

export type PlanType = keyof typeof PLAN_FEATURES;
export type FeatureType = typeof PLAN_FEATURES[PlanType]["features"][number];

/**
 * Verifica se o plano tem acesso a uma feature específica
 */
export function hasFeature(plan: PlanType, feature: string): boolean {
  const planFeatures = PLAN_FEATURES[plan]?.features || [];
  return planFeatures.includes(feature as any);
}

/**
 * Verifica se o plano está dentro dos limites
 */
export function checkPlanLimits(
  plan: PlanType,
  limits: {
    currentUnits?: number;
    currentUsers?: number;
    currentTicketsThisMonth?: number;
  }
): { allowed: boolean; reason?: string } {
  const planConfig = PLAN_FEATURES[plan];
  
  if (!planConfig) {
    return { allowed: false, reason: "Plano inválido" };
  }

  if (limits.currentUnits !== undefined && planConfig.maxUnits !== -1) {
    if (limits.currentUnits >= planConfig.maxUnits) {
      return { 
        allowed: false, 
        reason: `Limite de ${planConfig.maxUnits} unidades atingido. Faça upgrade para adicionar mais.` 
      };
    }
  }

  if (limits.currentUsers !== undefined && planConfig.maxUsers !== -1) {
    if (limits.currentUsers >= planConfig.maxUsers) {
      return { 
        allowed: false, 
        reason: `Limite de ${planConfig.maxUsers} usuários atingido. Faça upgrade para adicionar mais.` 
      };
    }
  }

  if (limits.currentTicketsThisMonth !== undefined && planConfig.maxTicketsPerMonth !== -1) {
    if (limits.currentTicketsThisMonth >= planConfig.maxTicketsPerMonth) {
      return { 
        allowed: false, 
        reason: `Limite de ${planConfig.maxTicketsPerMonth} tickets/mês atingido. Faça upgrade para continuar.` 
      };
    }
  }

  return { allowed: true };
}

/**
 * Middleware para verificar acesso a feature
 * Uso: requireFeature("import_export")
 */
export function requireFeature(feature: string) {
  return async (opts: { ctx: any; next: () => Promise<any> }) => {
    const { ctx, next } = opts;
    
    // Obter plano do usuário do contexto
    const userPlan = ctx.user?.subscription?.plan || "starter";
    
    if (!hasFeature(userPlan as PlanType, feature)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `Esta funcionalidade requer um plano superior. Seu plano atual: ${userPlan}. Feature necessária: ${feature}`,
      });
    }

    return next();
  };
}

/**
 * Middleware para verificar limites do plano
 */
export function requirePlanLimit(limitType: "units" | "users" | "tickets") {
  return async (opts: { ctx: any; next: () => Promise<any> }) => {
    const { ctx, next } = opts;
    
    const userPlan = ctx.user?.subscription?.plan || "starter";
    
    // TODO: Buscar contagens reais do banco
    const limits = {
      currentUnits: ctx.user?.organization?.unitCount || 0,
      currentUsers: ctx.user?.organization?.userCount || 0,
      currentTicketsThisMonth: ctx.user?.organization?.ticketsThisMonth || 0,
    };

    const limitKey = {
      units: "currentUnits",
      users: "currentUsers",
      tickets: "currentTicketsThisMonth",
    }[limitType] as keyof typeof limits;

    const check = checkPlanLimits(userPlan as PlanType, { [limitKey]: limits[limitKey] });

    if (!check.allowed) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: check.reason,
      });
    }

    return next();
  };
}

/**
 * Verifica se o trial ainda está ativo
 */
export function isTrialActive(trialEndsAt: Date | null): boolean {
  if (!trialEndsAt) return false;
  return new Date() < new Date(trialEndsAt);
}

/**
 * Calcula dias restantes do trial
 */
export function getTrialDaysRemaining(trialEndsAt: Date | null): number {
  if (!trialEndsAt) return 0;
  const now = new Date();
  const end = new Date(trialEndsAt);
  const diff = end.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

/**
 * Retorna informações completas do plano
 */
export function getPlanInfo(plan: PlanType) {
  const config = PLAN_FEATURES[plan];
  return {
    plan,
    limits: {
      maxUnits: config.maxUnits === -1 ? "Ilimitado" : config.maxUnits,
      maxUsers: config.maxUsers === -1 ? "Ilimitado" : config.maxUsers,
      maxTicketsPerMonth: config.maxTicketsPerMonth === -1 ? "Ilimitado" : config.maxTicketsPerMonth,
    },
    features: config.features,
    featureLabels: {
      tickets: "Gestão de Tickets",
      manuals: "Manuais Digitais",
      basic_reports: "Relatórios Básicos",
      advanced_reports: "Relatórios Avançados",
      import_export: "Importação/Exportação",
      pathology_registry: "Registro de Patologias",
      maintenance_schedule: "Agenda de Manutenções",
      api_access: "Acesso à API",
      custom_branding: "Marca Personalizada",
      white_label: "White Label",
      priority_support: "Suporte Prioritário",
      sla_guarantee: "Garantia de SLA",
      dedicated_account: "Gerente de Conta",
      custom_integrations: "Integrações Personalizadas",
    },
  };
}
