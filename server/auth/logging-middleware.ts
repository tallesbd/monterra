import type { Request } from "express";

/**
 * Interface para log de acesso
 */
export interface AccessLogData {
  userId?: number;
  action: string;
  resource?: string;
  resourceId?: number;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, any>;
}

/**
 * Extrai IP do request
 */
export function getClientIP(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

/**
 * Registra log de acesso
 */
export async function logAccess(data: AccessLogData): Promise<void> {
  try {
    // TODO: Inserir no banco de dados
    // await db.insert(accessLogs).values({
    //   userId: data.userId,
    //   action: data.action,
    //   resource: data.resource,
    //   resourceId: data.resourceId,
    //   ipAddress: data.ipAddress,
    //   userAgent: data.userAgent,
    //   details: data.details,
    // });

    // Por enquanto, apenas log no console
    console.log("[ACCESS_LOG]", {
      timestamp: new Date().toISOString(),
      ...data,
    });
  } catch (error) {
    console.error("[ACCESS_LOG_ERROR]", error);
  }
}

/**
 * Middleware para logging automático de ações
 */
export function createLoggingMiddleware(action: string, resource?: string) {
  return async (req: Request, userId?: number, resourceId?: number, details?: Record<string, any>) => {
    await logAccess({
      userId,
      action,
      resource,
      resourceId,
      ipAddress: getClientIP(req),
      userAgent: req.headers["user-agent"],
      details,
    });
  };
}

/**
 * Helper para registrar ações específicas
 */
export const LogActions = {
  // Autenticação
  LOGIN: "auth.login",
  LOGOUT: "auth.logout",
  LOGIN_FAILED: "auth.login_failed",

  // Gestão de usuários
  USER_CREATE: "user.create",
  USER_UPDATE: "user.update",
  USER_DELETE: "user.delete",
  ROLE_ASSIGN: "user.role_assign",
  ROLE_REVOKE: "user.role_revoke",

  // Aprovações
  MANAGER_REQUEST: "approval.manager_request",
  MANAGER_APPROVE: "approval.manager_approve",
  MANAGER_REJECT: "approval.manager_reject",

  // Importações
  IMPORT_PREVIEW: "import.preview",
  IMPORT_START: "import.start",
  IMPORT_SUCCESS: "import.success",
  IMPORT_FAIL: "import.fail",

  // Tickets
  TICKET_CREATE: "ticket.create",
  TICKET_UPDATE: "ticket.update",
  TICKET_DELETE: "ticket.delete",
  TICKET_ASSIGN: "ticket.assign",

  // Patologias
  PATHOLOGY_CREATE: "pathology.create",
  PATHOLOGY_UPDATE: "pathology.update",
  PATHOLOGY_DELETE: "pathology.delete",

  // As-Built
  ASBUILT_CREATE: "asbuilt.create",
  ASBUILT_UPDATE: "asbuilt.update",
  ASBUILT_DELETE: "asbuilt.delete",

  // Manutenções
  MAINTENANCE_CREATE: "maintenance.create",
  MAINTENANCE_UPDATE: "maintenance.update",
  MAINTENANCE_DELETE: "maintenance.delete",

  // Acesso a dados sensíveis
  VIEW_SENSITIVE_DATA: "data.view_sensitive",
  EXPORT_DATA: "data.export",
  BULK_DELETE: "data.bulk_delete",
} as const;

/**
 * Decorator para adicionar logging automático a funções
 */
export function withLogging(action: string, resource?: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const result = await originalMethod.apply(this, args);

      // Extrair contexto se disponível
      const ctx = args.find((arg) => arg?.user && arg?.req);
      if (ctx) {
        await logAccess({
          userId: ctx.user?.id,
          action,
          resource,
          ipAddress: getClientIP(ctx.req),
          userAgent: ctx.req.headers["user-agent"],
          details: { args: args.map((a) => (typeof a === "object" ? "[Object]" : a)) },
        });
      }

      return result;
    };

    return descriptor;
  };
}
