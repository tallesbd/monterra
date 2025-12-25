import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";

// Helper para gerar ID único
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Rotas de upload de fotos
  photos: router({
    // Upload de foto com metadados
    upload: publicProcedure
      .input(z.object({
        base64Data: z.string(), // Dados da imagem em base64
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
        
        // Converter base64 para Buffer
        const buffer = Buffer.from(base64Data, "base64");
        
        // Gerar caminho único para o arquivo
        const fileId = generateId();
        const extension = mimeType.split("/")[1] || "jpg";
        const storagePath = `manualluxo/photos/${category}/${fileId}-${fileName}.${extension}`;
        
        // Fazer upload para S3
        const { url, key } = await storagePut(storagePath, buffer, mimeType);
        
        // Gerar hash de integridade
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
            metadata: {
              ...metadata,
              hash: integrityHash,
            },
            uploadedAt: new Date().toISOString(),
          },
        };
      }),

    // Upload múltiplo de fotos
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
            
            // Gerar hash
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
              metadata: {
                ...photo.metadata,
                hash: integrityHash,
              },
              uploadedAt: new Date().toISOString(),
            };
          })
        );
        
        return {
          success: true,
          photos: results,
          count: results.length,
        };
      }),
  }),

  // Rotas de relatórios
  reports: router({
    // Gerar relatório de patologias
    generatePathologyReport: publicProcedure
      .input(z.object({
        propertyId: z.string(),
        dateRange: z.object({
          start: z.string(),
          end: z.string(),
        }).optional(),
        includePhotos: z.boolean().default(true),
        includeTimeline: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        // Retornar dados estruturados para geração de PDF no cliente
        return {
          success: true,
          reportType: "pathology",
          generatedAt: new Date().toISOString(),
          data: {
            propertyId: input.propertyId,
            dateRange: input.dateRange,
            includePhotos: input.includePhotos,
            includeTimeline: input.includeTimeline,
          },
        };
      }),

    // Gerar relatório de As-Built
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
          data: {
            propertyId: input.propertyId,
            asbuiltIds: input.asbuiltIds,
            includePhotos: input.includePhotos,
          },
        };
      }),

    // Gerar relatório de manutenções
    generateMaintenanceReport: publicProcedure
      .input(z.object({
        propertyId: z.string(),
        dateRange: z.object({
          start: z.string(),
          end: z.string(),
        }).optional(),
        status: z.array(z.enum(["scheduled", "in_progress", "completed", "overdue", "cancelled"])).optional(),
        type: z.array(z.enum(["preventive", "corrective", "predictive"])).optional(),
      }))
      .mutation(async ({ input }) => {
        return {
          success: true,
          reportType: "maintenance",
          generatedAt: new Date().toISOString(),
          data: {
            propertyId: input.propertyId,
            dateRange: input.dateRange,
            status: input.status,
            type: input.type,
          },
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
