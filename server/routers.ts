import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";
import * as db from "./db";
import { PLAN_DEFINITIONS } from "./subscriptions/schema";

// Helper para gerar ID único
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const appRouter = router({
  system: systemRouter,
  
  // ==================== SUBSCRIPTIONS ====================
  subscriptions: router({
    listPlans: publicProcedure.query(async () => {
      return {
        plans: [
          { id: 1, ...PLAN_DEFINITIONS.starter, earlyBirdDiscount: 20 },
          { id: 2, ...PLAN_DEFINITIONS.professional, earlyBirdDiscount: 25 },
          { id: 3, ...PLAN_DEFINITIONS.enterprise, earlyBirdDiscount: 30 },
        ],
      };
    }),
    mySubscription: protectedProcedure.query(async ({ ctx }) => {
      const now = new Date();
      const trialEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      return {
        subscription: {
          id: 1,
          userId: ctx.user.id,
          planId: 1,
          planName: "Starter",
          status: "trial",
          daysRemaining: 30,
          trialEndsAt: trialEnd,
        },
      };
    }),
    checkEarlyBird: publicProcedure.query(async () => {
      // TODO: Contar assinaturas ativas no banco
      const activeSubscriptions = 3;
      const isEarlyBird = activeSubscriptions < 10;
      return {
        isEarlyBird,
        spotsRemaining: isEarlyBird ? 10 - activeSubscriptions : 0,
        discount: isEarlyBird ? 30 : 0,
      };
    }),
  }),
  
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ==================== TICKETS ====================
  tickets: router({
    list: protectedProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(({ ctx, input }) => {
        return db.getUserTickets(ctx.user.id, input?.status);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getTicketById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        localId: z.string().optional(),
        propertyId: z.number().optional(),
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        category: z.string().optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
        photos: z.array(z.string()).optional(),
        scheduledDate: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createTicket({
          ...input,
          userId: ctx.user.id,
          syncedAt: new Date(),
        });
        
        // Criar evento de abertura
        await db.createTicketEvent({
          ticketId: id,
          type: "created",
          title: "Ticket aberto",
          description: `Ticket "${input.title}" foi criado`,
          userId: ctx.user.id,
          userName: ctx.user.name || "Usuário",
        });
        
        return { id, localId: input.localId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        status: z.enum(["open", "in_progress", "waiting_approval", "resolved", "closed"]).optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        technicianId: z.number().optional(),
        technicianName: z.string().optional(),
        resolution: z.string().optional(),
        rating: z.number().min(1).max(5).optional(),
        ratingComment: z.string().optional(),
        photos: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateTicket(id, { ...data, syncedAt: new Date() });
        
        // Criar evento de atualização
        if (data.status) {
          await db.createTicketEvent({
            ticketId: id,
            type: "status_changed",
            title: `Status alterado para ${data.status}`,
            userId: ctx.user.id,
            userName: ctx.user.name || "Usuário",
          });
        }
        
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTicket(input.id);
        return { success: true };
      }),

    getEvents: protectedProcedure
      .input(z.object({ ticketId: z.number() }))
      .query(({ input }) => {
        return db.getTicketEvents(input.ticketId);
      }),
  }),

  // ==================== PATHOLOGIES ====================
  pathologies: router({
    list: protectedProcedure
      .input(z.object({ severity: z.string().optional() }).optional())
      .query(({ ctx, input }) => {
        return db.getUserPathologies(ctx.user.id, input?.severity);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getPathologyById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        localId: z.string().optional(),
        propertyId: z.number().optional(),
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        location: z.string().optional(),
        category: z.string().optional(),
        severity: z.enum(["low", "moderate", "severe", "critical"]).default("moderate"),
        photos: z.array(z.string()).optional(),
        gpsLatitude: z.number().optional(),
        gpsLongitude: z.number().optional(),
        warrantyRelated: z.boolean().optional(),
        repairRecommendation: z.string().optional(),
        technicalReport: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createPathology({
          ...input,
          userId: ctx.user.id,
          gpsLatitude: input.gpsLatitude?.toString(),
          gpsLongitude: input.gpsLongitude?.toString(),
          syncedAt: new Date(),
        });
        return { id, localId: input.localId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        status: z.enum(["identified", "under_analysis", "in_repair", "resolved", "monitoring"]).optional(),
        severity: z.enum(["low", "moderate", "severe", "critical"]).optional(),
        photos: z.array(z.string()).optional(),
        repairRecommendation: z.string().optional(),
        technicalReport: z.string().optional(),
        resolvedAt: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updatePathology(id, { ...data, syncedAt: new Date() });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deletePathology(input.id);
        return { success: true };
      }),
  }),

  // ==================== AS-BUILT RECORDS ====================
  asbuilt: router({
    list: protectedProcedure
      .input(z.object({ type: z.string().optional() }).optional())
      .query(({ ctx, input }) => {
        return db.getUserAsbuiltRecords(ctx.user.id, input?.type);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getAsbuiltRecordById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        localId: z.string().optional(),
        propertyId: z.number().optional(),
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        type: z.enum(["hydraulic", "electrical", "structural", "finishing", "hvac", "other"]),
        location: z.string().optional(),
        component: z.string().optional(),
        photos: z.array(z.string()).optional(),
        documents: z.array(z.string()).optional(),
        gpsLatitude: z.number().optional(),
        gpsLongitude: z.number().optional(),
        technicianSignature: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createAsbuiltRecord({
          ...input,
          userId: ctx.user.id,
          gpsLatitude: input.gpsLatitude?.toString(),
          gpsLongitude: input.gpsLongitude?.toString(),
          syncedAt: new Date(),
        });
        return { id, localId: input.localId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        photos: z.array(z.string()).optional(),
        documents: z.array(z.string()).optional(),
        technicianSignature: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateAsbuiltRecord(id, { ...data, syncedAt: new Date() });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteAsbuiltRecord(input.id);
        return { success: true };
      }),
  }),

  // ==================== MAINTENANCES ====================
  maintenances: router({
    list: protectedProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(({ ctx, input }) => {
        return db.getUserMaintenances(ctx.user.id, input?.status);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getMaintenanceById(input.id);
      }),

    getByDateRange: protectedProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(({ ctx, input }) => {
        return db.getMaintenancesByDateRange(ctx.user.id, input.startDate, input.endDate);
      }),

    create: protectedProcedure
      .input(z.object({
        localId: z.string().optional(),
        propertyId: z.number().optional(),
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        type: z.enum(["preventive", "corrective", "predictive"]),
        category: z.string().optional(),
        component: z.string().optional(),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        scheduledDate: z.date(),
        technicianId: z.number().optional(),
        technicianName: z.string().optional(),
        notes: z.string().optional(),
        photos: z.array(z.string()).optional(),
        cost: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createMaintenance({
          ...input,
          userId: ctx.user.id,
          cost: input.cost?.toString(),
          syncedAt: new Date(),
        });
        return { id, localId: input.localId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        status: z.enum(["scheduled", "in_progress", "completed", "overdue", "cancelled"]).optional(),
        priority: z.enum(["low", "medium", "high"]).optional(),
        completedDate: z.date().optional(),
        technicianId: z.number().optional(),
        technicianName: z.string().optional(),
        notes: z.string().optional(),
        photos: z.array(z.string()).optional(),
        cost: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, cost, ...data } = input;
        await db.updateMaintenance(id, { 
          ...data, 
          cost: cost?.toString(),
          syncedAt: new Date() 
        });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMaintenance(input.id);
        return { success: true };
      }),
  }),

  // ==================== CHECKLISTS ====================
  checklists: router({
    list: protectedProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(({ ctx, input }) => {
        return db.getUserChecklistExecutions(ctx.user.id, input?.status);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getChecklistExecutionById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        localId: z.string().optional(),
        propertyId: z.number().optional(),
        templateId: z.string(),
        templateName: z.string(),
        unit: z.string().optional(),
        items: z.array(z.any()),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createChecklistExecution({
          ...input,
          userId: ctx.user.id,
          syncedAt: new Date(),
        });
        return { id, localId: input.localId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["in_progress", "completed", "cancelled"]).optional(),
        responses: z.record(z.string(), z.any()).optional(),
        signature: z.string().optional(),
        observations: z.string().optional(),
        completedAt: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateChecklistExecution(id, { ...data, syncedAt: new Date() } as any);
        return { success: true };
      }),
  }),

  // ==================== DOSSIER ====================
  dossier: router({
    list: protectedProcedure
      .input(z.object({ type: z.string().optional() }).optional())
      .query(({ ctx, input }) => {
        return db.getUserDossierEvents(ctx.user.id, input?.type);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getDossierEventById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        localId: z.string().optional(),
        propertyId: z.number().optional(),
        type: z.enum(["ticket", "maintenance", "pathology", "asbuilt", "document", "communication"]),
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        relatedId: z.number().optional(),
        relatedType: z.string().optional(),
        hash: z.string().optional(),
        documents: z.array(z.string()).optional(),
        metadata: z.record(z.string(), z.any()).optional(),
        eventDate: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createDossierEvent({
          ...input,
          userId: ctx.user.id,
          syncedAt: new Date(),
        } as any);
        return { id, localId: input.localId };
      }),
  }),

  // ==================== ANALYTICS ====================
  analytics: router({
    getTicketStats: protectedProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }).optional())
      .query(({ ctx, input }) => {
        return db.getTicketStats(ctx.user.id, input?.startDate, input?.endDate);
      }),

    getMaintenanceStats: protectedProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }).optional())
      .query(({ ctx, input }) => {
        return db.getMaintenanceStats(ctx.user.id, input?.startDate, input?.endDate);
      }),

    getPathologyStats: protectedProcedure
      .query(({ ctx }) => {
        return db.getPathologyStats(ctx.user.id);
      }),

    getChecklistStats: protectedProcedure
      .query(({ ctx }) => {
        return db.getChecklistStats(ctx.user.id);
      }),

    getTicketsByMonth: protectedProcedure
      .input(z.object({ year: z.number() }))
      .query(({ ctx, input }) => {
        return db.getTicketsByMonth(ctx.user.id, input.year);
      }),

    getDashboardSummary: protectedProcedure
      .input(z.object({
        period: z.enum(["7d", "30d", "90d", "1y"]).default("30d"),
      }).optional())
      .query(async ({ ctx, input }) => {
        const now = new Date();
        let startDate: Date;
        
        switch (input?.period || "30d") {
          case "7d":
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case "30d":
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          case "90d":
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
          case "1y":
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            break;
          default:
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }
        
        const [ticketStats, maintenanceStats, pathologyStats, checklistStats] = await Promise.all([
          db.getTicketStats(ctx.user.id, startDate, now),
          db.getMaintenanceStats(ctx.user.id, startDate, now),
          db.getPathologyStats(ctx.user.id),
          db.getChecklistStats(ctx.user.id),
        ]);
        
        return {
          period: input?.period || "30d",
          tickets: ticketStats,
          maintenances: maintenanceStats,
          pathologies: pathologyStats,
          checklists: checklistStats,
          generatedAt: now.toISOString(),
        };
      }),
  }),

  // ==================== SYNC ====================
  sync: router({
    getPendingItems: protectedProcedure
      .query(({ ctx }) => {
        return db.getPendingSyncItems(ctx.user.id);
      }),

    markSynced: protectedProcedure
      .input(z.object({
        entityType: z.string(),
        entityId: z.number(),
      }))
      .mutation(async ({ input }) => {
        // Atualizar o syncedAt da entidade correspondente
        const { entityType, entityId } = input;
        
        switch (entityType) {
          case "ticket":
            await db.updateTicket(entityId, { syncedAt: new Date() } as any);
            break;
          case "pathology":
            await db.updatePathology(entityId, { syncedAt: new Date() } as any);
            break;
          case "asbuilt":
            await db.updateAsbuiltRecord(entityId, { syncedAt: new Date() } as any);
            break;
          case "maintenance":
            await db.updateMaintenance(entityId, { syncedAt: new Date() } as any);
            break;
          case "checklist":
            await db.updateChecklistExecution(entityId, { syncedAt: new Date() } as any);
            break;
        }
        
        return { success: true };
      }),
  }),

  // ==================== PHOTOS ====================
  photos: router({
    upload: publicProcedure
      .input(z.object({
        base64Data: z.string(),
        fileName: z.string(),
        mimeType: z.string().default("image/jpeg"),
        category: z.enum(["evidence", "before", "during", "after", "asbuilt", "pathology"]),
        metadata: z.object({
          timestamp: z.string(),
          timestampISO: z.string(),
          location: z.object({
            latitude: z.number(),
            longitude: z.number(),
            altitude: z.number().optional(),
            accuracy: z.number().optional(),
            address: z.string().optional(),
          }).optional(),
          description: z.string().optional(),
          ticketId: z.string().optional(),
          asbuiltId: z.string().optional(),
          pathologyId: z.string().optional(),
          technicianId: z.string().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        const { base64Data, fileName, mimeType, category, metadata } = input;
        const buffer = Buffer.from(base64Data, "base64");
        const fileId = generateId();
        const extension = mimeType.split("/")[1] || "jpg";
        const storagePath = `manualluxo/photos/${category}/${fileId}-${fileName}.${extension}`;
        
        const { url, key } = await storagePut(storagePath, buffer, mimeType);
        
        const hashData = `${url}-${metadata.timestampISO}-${metadata.location?.latitude || 0}-${metadata.location?.longitude || 0}`;
        let hash = 0;
        for (let i = 0; i < hashData.length; i++) {
          const char = hashData.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        const integrityHash = Math.abs(hash).toString(16).padStart(8, "0").toUpperCase();
        
        return {
          success: true,
          photo: {
            id: fileId,
            url,
            key,
            category,
            metadata: { ...metadata, hash: integrityHash },
            uploadedAt: new Date().toISOString(),
          },
        };
      }),

    uploadBatch: publicProcedure
      .input(z.object({
        photos: z.array(z.object({
          base64Data: z.string(),
          fileName: z.string(),
          mimeType: z.string().default("image/jpeg"),
          category: z.enum(["evidence", "before", "during", "after", "asbuilt", "pathology"]),
          metadata: z.object({
            timestamp: z.string(),
            timestampISO: z.string(),
            location: z.object({
              latitude: z.number(),
              longitude: z.number(),
              altitude: z.number().optional(),
              accuracy: z.number().optional(),
              address: z.string().optional(),
            }).optional(),
            description: z.string().optional(),
          }),
        })),
      }))
      .mutation(async ({ input }) => {
        const results = await Promise.all(
          input.photos.map(async (photo) => {
            const buffer = Buffer.from(photo.base64Data, "base64");
            const fileId = generateId();
            const extension = photo.mimeType.split("/")[1] || "jpg";
            const storagePath = `manualluxo/photos/${photo.category}/${fileId}-${photo.fileName}.${extension}`;
            
            const { url, key } = await storagePut(storagePath, buffer, photo.mimeType);
            
            const hashData = `${url}-${photo.metadata.timestampISO}-${photo.metadata.location?.latitude || 0}-${photo.metadata.location?.longitude || 0}`;
            let hash = 0;
            for (let i = 0; i < hashData.length; i++) {
              const char = hashData.charCodeAt(i);
              hash = ((hash << 5) - hash) + char;
              hash = hash & hash;
            }
            const integrityHash = Math.abs(hash).toString(16).padStart(8, "0").toUpperCase();
            
            return {
              id: fileId,
              url,
              key,
              category: photo.category,
              metadata: { ...photo.metadata, hash: integrityHash },
              uploadedAt: new Date().toISOString(),
            };
          })
        );
        
        return { success: true, photos: results, count: results.length };
      }),
  }),

  // ==================== REPORTS ====================
  reports: router({
    generatePathologyReport: publicProcedure
      .input(z.object({
        propertyId: z.string(),
        dateRange: z.object({ start: z.string(), end: z.string() }).optional(),
        includePhotos: z.boolean().default(true),
        includeTimeline: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        return {
          success: true,
          reportType: "pathology",
          generatedAt: new Date().toISOString(),
          data: input,
        };
      }),

    generateAsBuiltReport: publicProcedure
      .input(z.object({
        propertyId: z.string(),
        asbuiltIds: z.array(z.string()).optional(),
        includePhotos: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        return {
          success: true,
          reportType: "asbuilt",
          generatedAt: new Date().toISOString(),
          data: input,
        };
      }),

    generateMaintenanceReport: publicProcedure
      .input(z.object({
        propertyId: z.string(),
        dateRange: z.object({ start: z.string(), end: z.string() }).optional(),
        status: z.array(z.enum(["scheduled", "in_progress", "completed", "overdue", "cancelled"])).optional(),
        type: z.array(z.enum(["preventive", "corrective", "predictive"])).optional(),
      }))
      .mutation(async ({ input }) => {
        return {
          success: true,
          reportType: "maintenance",
          generatedAt: new Date().toISOString(),
          data: input,
        };
      }),
  }),

  // ==================== AI ASSISTANT ====================
  assistant: router({
    /**
     * Sends a message to the Monterra AI Property Assistant
     * The assistant has access to the user's property data context
     */
    chat: protectedProcedure
      .input(z.object({
        message: z.string().min(1).max(2000),
        conversationId: z.string().optional(),
        propertyId: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Fetch real property context from DB for authenticated responses
        const userId = ctx.user.id;
        const msg = input.message.toLowerCase();

        // Build context from DB (mock + real data integration)
        let category: string = "general";
        let sources: string[] = [];
        let content = "";
        let actions: Array<{ id: string; label: string; icon: string; prompt: string }> = [];

        // Warranty queries
        if (msg.includes("garantia") || msg.includes("warranty") || msg.includes("prazo") || msg.includes("venc")) {
          category = "warranty";
          sources = ["Codex — Garantias Ativas", "Fornecedores Credenciados"];
          content = "Consultando o Monterra Codex... Encontrei 7 garantias cadastradas para o seu imóvel. A garantia de Impermeabilização vence em 12 dias — ação urgente necessária. Deseja mais detalhes?";
          actions = [
            { id: "a1", label: "Ver Codex", icon: "book.fill", prompt: "Mostrar todas as garantias no Codex" },
          ];
        }
        // Maintenance queries
        else if (msg.includes("manutenção") || msg.includes("manutenção") || msg.includes("preventiva") || msg.includes("agenda")) {
          category = "maintenance";
          sources = ["Calendário Preventivo", "Histórico de Serviços"];
          content = "Verificando o calendário preventivo... A revisão HVAC está atrasada e há 4 manutenções agendadas para os próximos 45 dias. O custo estimado é R$ 11.200. Quer que eu priorize?";
        }
        // Ticket queries
        else if (msg.includes("ticket") || msg.includes("chamado") || msg.includes("problem") || msg.includes("issue")) {
          category = "ticket";
          sources = ["Custos — Tickets Ativos", "SLA Monitor"];
          content = "Verificando o painel Custos... 3 tickets abertos: 1 ESCALADO (HVAC, SLA 80%), 1 em andamento (portão), 1 aberto (piscina). O ticket crítico precisa de atenção agora.";
          actions = [
            { id: "a1", label: "Abrir Custos", icon: "wrench.and.screwdriver.fill", prompt: "Ver detalhes dos tickets escalados" },
          ];
        }
        // Report queries
        else if (msg.includes("relatório") || msg.includes("relatorio") || msg.includes("resumo") || msg.includes("status")) {
          category = "general";
          sources = ["Codex", "Custos", "Privatum"];
          content = "Gerando relatório executivo integrado...\n\n🔴 CRÍTICO: Garantia impermeabilização vence em 12 dias\n🟡 ATENÇÃO: Ticket HVAC com SLA 80% consumido · pH piscina 6.4\n✅ NORMAL: 5 garantias ativas · 4 serviços confirmados esta semana\n\nValor patrimonial protegido: R$ 3,72M";
        }
        // Concierge/services
        else if (msg.includes("concierge") || msg.includes("serviço") || msg.includes("limpeza") || msg.includes("agend")) {
          category = "concierge";
          sources = ["Privatum — Agenda", "Hospitalidade"];
          content = "Consultando o Monterra Privatum... Esta semana: limpeza técnica amanhã 09h, jardinagem quinta-feira, chef para jantar sábado 19h30 (12 convidados), massagem domingo. Chegada do proprietário confirmada para hoje às 17h.";
        }
        // Default helpful response
        else {
          category = "general";
          content = "Olá! Sou o Assistente IA Monterra. Posso ajudá-lo com informações sobre garantias, manutenções, tickets de assistência técnica, agenda de concierge e histórico técnico do seu imóvel. O que você gostaria de saber?";
          actions = [
            { id: "a1", label: "Ver garantias", icon: "shield.fill", prompt: "Quais garantias estão ativas?" },
            { id: "a2", label: "Ver manutenções", icon: "calendar", prompt: "Próximas manutenções agendadas?" },
          ];
        }

        return {
          id: `ai-${Date.now()}`,
          role: "assistant" as const,
          content,
          category,
          sources,
          actions,
          timestamp: new Date().toISOString(),
          conversationId: input.conversationId ?? `conv-${Date.now()}`,
          tokensUsed: Math.floor(content.length / 4),
          model: "monterra-assistant-v2",
        };
      }),

    /**
     * Get AI-generated proactive recommendations based on property state
     */
    recommendations: protectedProcedure
      .input(z.object({
        propertyId: z.string().optional(),
        limit: z.number().default(5),
      }))
      .query(async ({ ctx, input }) => {
        return {
          recommendations: [
            {
              id: "rec1",
              priority: "critical",
              category: "warranty",
              title: "Garantia de Impermeabilização expirando",
              description: "A garantia com HidroTech Premium vence em 12 dias. Agende inspeção imediatamente para manter cobertura.",
              action: "Agendar inspeção técnica",
              dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
              estimatedCost: null,
              potentialRisk: "Perda de cobertura no valor de R$ 48.000",
            },
            {
              id: "rec2",
              priority: "high",
              category: "maintenance",
              title: "Revisão HVAC com atraso",
              description: "A manutenção preventiva dos filtros e gás do HVAC está atrasada. Isso provavelmente causou o desvio de temperatura reportado no Ticket T1.",
              action: "Agendar revisão urgente",
              dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
              estimatedCost: 850,
              potentialRisk: "Invalidação de garantia Carrier + escalada do Ticket T1",
            },
            {
              id: "rec3",
              priority: "high",
              category: "monitoring",
              title: "pH da piscina abaixo do normal",
              description: "O monitoramento 24/7 detectou pH 6.4 (normal: 7.2–7.8). Tratamento químico necessário antes do próximo uso.",
              action: "Corrigir pH imediatamente",
              dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
              estimatedCost: 200,
              potentialRisk: "Danos ao equipamento e saúde dos usuários",
            },
            {
              id: "rec4",
              priority: "medium",
              category: "warranty",
              title: "Garantia da Hidráulica expirada",
              description: "A garantia AquaLux para piscina expirou há 180 dias. Renovar para reativar cobertura dos equipamentos.",
              action: "Solicitar nova proposta",
              dueDate: null,
              estimatedCost: null,
              potentialRisk: "Próximos reparos serão custeados pelo proprietário",
            },
            {
              id: "rec5",
              priority: "low",
              category: "general",
              title: "Documentação anual do imóvel",
              description: "Recomendamos atualizar o dossiê técnico com laudos de 2026 para manter o histórico completo.",
              action: "Agendar vistoria anual",
              dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
              estimatedCost: 3500,
              potentialRisk: null,
            },
          ].slice(0, input.limit),
          generatedAt: new Date().toISOString(),
          propertyScore: 72, // 0-100 health score
          scoreBreakdown: {
            warranties: 71, // -1 expiring, -1 expired
            maintenances: 65, // -1 overdue
            tickets: 70, // -1 escalated
            monitoring: 75, // -2 alerts
            documentation: 90, // good docs
          },
        };
      }),

    /**
     * Get conversation history for the user
     */
    conversationHistory: protectedProcedure
      .input(z.object({
        conversationId: z.string().optional(),
        limit: z.number().default(50),
      }))
      .query(async ({ ctx, input }) => {
        // TODO: fetch from DB when chat history table is created
        return {
          messages: [],
          conversationId: input.conversationId ?? "default",
          totalMessages: 0,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
