import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";

// Tipos
export type PhotoCategory = "evidence" | "before" | "during" | "after" | "asbuilt" | "pathology";

export interface PhotoMetadata {
  timestamp: string;
  timestampISO: string;
  location?: {
    latitude: number;
    longitude: number;
    altitude?: number;
    accuracy?: number;
    address?: string;
  };
  description?: string;
  ticketId?: string;
  asbuiltId?: string;
  pathologyId?: string;
  technicianId?: string;
}

export interface UploadedPhoto {
  id: string;
  url: string;
  key: string;
  category: PhotoCategory;
  metadata: PhotoMetadata & { hash: string };
  uploadedAt: string;
}

export interface UploadProgress {
  current: number;
  total: number;
  percentage: number;
}

export interface PendingUpload {
  id: string;
  uri: string;
  category: PhotoCategory;
  metadata: PhotoMetadata;
  status: "pending" | "uploading" | "completed" | "failed";
  error?: string;
  result?: UploadedPhoto;
}

// Configurações
const MAX_IMAGE_WIDTH = 1920;
const MAX_IMAGE_HEIGHT = 1920;
const COMPRESSION_QUALITY = 0.8;
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://127.0.0.1:3000";

/**
 * Serviço de upload de fotos para o servidor
 */
export class PhotoUploadService {
  private static instance: PhotoUploadService;
  private pendingUploads: Map<string, PendingUpload> = new Map();

  private constructor() {}

  static getInstance(): PhotoUploadService {
    if (!PhotoUploadService.instance) {
      PhotoUploadService.instance = new PhotoUploadService();
    }
    return PhotoUploadService.instance;
  }

  /**
   * Comprime e redimensiona uma imagem antes do upload
   */
  async compressImage(uri: string): Promise<string> {
    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: MAX_IMAGE_WIDTH, height: MAX_IMAGE_HEIGHT } }],
        { compress: COMPRESSION_QUALITY, format: ImageManipulator.SaveFormat.JPEG }
      );
      return result.uri;
    } catch (error) {
      console.warn("Erro ao comprimir imagem, usando original:", error);
      return uri;
    }
  }

  /**
   * Converte URI de arquivo para base64
   */
  async uriToBase64(uri: string): Promise<string> {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return base64;
    } catch (error) {
      console.error("Erro ao converter para base64:", error);
      throw new Error("Falha ao processar imagem");
    }
  }

  /**
   * Extrai o nome do arquivo da URI
   */
  getFileNameFromUri(uri: string): string {
    const parts = uri.split("/");
    const fileName = parts[parts.length - 1] || `photo_${Date.now()}`;
    return fileName.replace(/\.[^/.]+$/, ""); // Remove extensão
  }

  /**
   * Gera hash de integridade para uma foto
   */
  generateHash(url: string, timestampISO: string, latitude: number, longitude: number): string {
    const hashData = `${url}-${timestampISO}-${latitude}-${longitude}`;
    let hash = 0;
    for (let i = 0; i < hashData.length; i++) {
      const char = hashData.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(8, "0").toUpperCase();
  }

  /**
   * Upload de uma única foto via API REST
   */
  async uploadPhoto(
    uri: string,
    category: PhotoCategory,
    metadata: PhotoMetadata,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadedPhoto> {
    const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    
    try {
      this.pendingUploads.set(uploadId, {
        id: uploadId,
        uri,
        category,
        metadata,
        status: "uploading",
      });

      onProgress?.({ current: 0, total: 3, percentage: 0 });

      // 1. Comprimir imagem
      const compressedUri = await this.compressImage(uri);
      onProgress?.({ current: 1, total: 3, percentage: 33 });

      // 2. Converter para base64
      const base64Data = await this.uriToBase64(compressedUri);
      onProgress?.({ current: 2, total: 3, percentage: 66 });

      // 3. Fazer upload via API REST
      const fileName = this.getFileNameFromUri(uri);
      const response = await fetch(`${API_BASE_URL}/api/trpc/photos.upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          json: {
            base64Data,
            fileName,
            mimeType: "image/jpeg",
            category,
            metadata,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const result = await response.json();
      onProgress?.({ current: 3, total: 3, percentage: 100 });

      const uploadedPhoto = result.result?.data?.photo || {
        id: uploadId,
        url: `local://${uri}`,
        key: fileName,
        category,
        metadata: {
          ...metadata,
          hash: this.generateHash(uri, metadata.timestampISO, metadata.location?.latitude || 0, metadata.location?.longitude || 0),
        },
        uploadedAt: new Date().toISOString(),
      };

      this.pendingUploads.set(uploadId, {
        id: uploadId,
        uri,
        category,
        metadata,
        status: "completed",
        result: uploadedPhoto,
      });

      return uploadedPhoto;
    } catch (error) {
      console.error("Erro no upload:", error);
      
      // Salvar para retry posterior
      this.pendingUploads.set(uploadId, {
        id: uploadId,
        uri,
        category,
        metadata,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });

      // Retornar versão local com hash
      return {
        id: uploadId,
        url: uri,
        key: this.getFileNameFromUri(uri),
        category,
        metadata: {
          ...metadata,
          hash: this.generateHash(uri, metadata.timestampISO, metadata.location?.latitude || 0, metadata.location?.longitude || 0),
        },
        uploadedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Upload de múltiplas fotos com progresso
   */
  async uploadPhotos(
    photos: Array<{
      uri: string;
      category: PhotoCategory;
      metadata: PhotoMetadata;
    }>,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadedPhoto[]> {
    const results: UploadedPhoto[] = [];
    const total = photos.length;

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];
      onProgress?.({ current: i, total, percentage: Math.round((i / total) * 100) });

      try {
        const uploaded = await this.uploadPhoto(
          photo.uri,
          photo.category,
          photo.metadata
        );
        results.push(uploaded);
      } catch (error) {
        console.error(`Erro no upload da foto ${i + 1}:`, error);
        // Continua com as próximas fotos
      }
    }

    onProgress?.({ current: total, total, percentage: 100 });
    return results;
  }

  /**
   * Retorna uploads pendentes que falharam
   */
  getFailedUploads(): PendingUpload[] {
    return Array.from(this.pendingUploads.values()).filter(u => u.status === "failed");
  }

  /**
   * Tenta novamente uploads que falharam
   */
  async retryFailedUploads(onProgress?: (progress: UploadProgress) => void): Promise<UploadedPhoto[]> {
    const failed = this.getFailedUploads();
    const results: UploadedPhoto[] = [];

    for (let i = 0; i < failed.length; i++) {
      const upload = failed[i];
      onProgress?.({ current: i, total: failed.length, percentage: Math.round((i / failed.length) * 100) });

      try {
        const result = await this.uploadPhoto(upload.uri, upload.category, upload.metadata);
        results.push(result);
      } catch (error) {
        console.error(`Retry falhou para ${upload.id}:`, error);
      }
    }

    onProgress?.({ current: failed.length, total: failed.length, percentage: 100 });
    return results;
  }

  /**
   * Limpa uploads completados do cache
   */
  clearCompletedUploads(): void {
    for (const [id, upload] of this.pendingUploads) {
      if (upload.status === "completed") {
        this.pendingUploads.delete(id);
      }
    }
  }
}

// Exportar instância singleton
export const photoUploadService = PhotoUploadService.getInstance();
