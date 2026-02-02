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
});

export type AppRouter = typeof appRouter;
