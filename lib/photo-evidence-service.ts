import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";

// Tipos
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
  device?: {
    platform: string;
    osVersion: string;
  };
  hash?: string;
}

export interface EvidencePhoto {
  id: string;
  uri: string;
  localUri?: string;
  metadata: PhotoMetadata;
  category: "before" | "during" | "after" | "evidence";
  description?: string;
  verified: boolean;
}

export interface CaptureOptions {
  quality?: number;
  category?: EvidencePhoto["category"];
  includeLocation?: boolean;
  description?: string;
}

// Gerar hash simples para integridade (em produção usar crypto)
function generateSimpleHash(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(8, "0").toUpperCase();
}

// Formatar timestamp para exibição
function formatTimestamp(date: Date): string {
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// Serviço de coleta de fotos com evidências
export class PhotoEvidenceService {
  private static instance: PhotoEvidenceService;

  static getInstance(): PhotoEvidenceService {
    if (!PhotoEvidenceService.instance) {
      PhotoEvidenceService.instance = new PhotoEvidenceService();
    }
    return PhotoEvidenceService.instance;
  }

  // Solicitar permissões necessárias
  async requestPermissions(): Promise<{ camera: boolean; location: boolean }> {
    const cameraResult = await ImagePicker.requestCameraPermissionsAsync();
    const locationResult = await Location.requestForegroundPermissionsAsync();

    return {
      camera: cameraResult.status === "granted",
      location: locationResult.status === "granted",
    };
  }

  // Obter localização atual com alta precisão
  async getCurrentLocation(): Promise<PhotoMetadata["location"] | undefined> {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== "granted") {
        return undefined;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Tentar obter endereço (reverse geocoding)
      let address: string | undefined;
      try {
        const [addressResult] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        if (addressResult) {
          address = [
            addressResult.street,
            addressResult.streetNumber,
            addressResult.district,
            addressResult.city,
            addressResult.region,
          ]
            .filter(Boolean)
            .join(", ");
        }
      } catch {
        // Ignorar erro de geocoding
      }

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude ?? undefined,
        accuracy: location.coords.accuracy ?? undefined,
        address,
      };
    } catch (error) {
      console.error("Error getting location:", error);
      return undefined;
    }
  }

  // Capturar foto com metadados completos
  async capturePhoto(options: CaptureOptions = {}): Promise<EvidencePhoto | null> {
    const {
      quality = 0.85,
      category = "evidence",
      includeLocation = true,
      description,
    } = options;

    // Verificar permissão da câmera
    const { status } = await ImagePicker.getCameraPermissionsAsync();
    if (status !== "granted") {
      const { status: newStatus } = await ImagePicker.requestCameraPermissionsAsync();
      if (newStatus !== "granted") {
        throw new Error("Permissão de câmera negada");
      }
    }

    // Obter localização antes de capturar (para precisão)
    let location: PhotoMetadata["location"] | undefined;
    if (includeLocation) {
      location = await this.getCurrentLocation();
    }

    // Capturar foto
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: "images",
      allowsEditing: false,
      quality,
      exif: true,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    const asset = result.assets[0];
    const now = new Date();

    // Criar metadados
    const metadata: PhotoMetadata = {
      timestamp: formatTimestamp(now),
      timestampISO: now.toISOString(),
      location,
      device: {
        platform: Platform.OS,
        osVersion: Platform.Version?.toString() || "unknown",
      },
    };

    // Gerar hash de integridade
    const hashData = `${asset.uri}-${metadata.timestampISO}-${location?.latitude || 0}-${location?.longitude || 0}`;
    metadata.hash = generateSimpleHash(hashData);

    // Criar objeto de evidência
    const evidence: EvidencePhoto = {
      id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      uri: asset.uri,
      metadata,
      category,
      description,
      verified: true,
    };

    return evidence;
  }

  // Selecionar fotos da galeria
  async pickFromGallery(options: CaptureOptions = {}): Promise<EvidencePhoto[]> {
    const {
      quality = 0.85,
      category = "evidence",
      includeLocation = false,
    } = options;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsMultipleSelection: true,
      quality,
    });

    if (result.canceled || !result.assets) {
      return [];
    }

    const now = new Date();
    let location: PhotoMetadata["location"] | undefined;
    if (includeLocation) {
      location = await this.getCurrentLocation();
    }

    return result.assets.map((asset, index) => {
      const metadata: PhotoMetadata = {
        timestamp: formatTimestamp(now),
        timestampISO: now.toISOString(),
        location,
        device: {
          platform: Platform.OS,
          osVersion: Platform.Version?.toString() || "unknown",
        },
      };

      const hashData = `${asset.uri}-${metadata.timestampISO}-${index}`;
      metadata.hash = generateSimpleHash(hashData);

      return {
        id: `photo-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
        uri: asset.uri,
        metadata,
        category,
        verified: false, // Fotos da galeria não são verificadas automaticamente
      };
    });
  }

  // Verificar integridade de uma foto
  verifyPhotoIntegrity(photo: EvidencePhoto): boolean {
    if (!photo.metadata.hash) {
      return false;
    }

    const hashData = `${photo.uri}-${photo.metadata.timestampISO}-${photo.metadata.location?.latitude || 0}-${photo.metadata.location?.longitude || 0}`;
    const expectedHash = generateSimpleHash(hashData);

    return photo.metadata.hash === expectedHash;
  }

  // Gerar relatório de evidências para dossiê
  generateEvidenceReport(photos: EvidencePhoto[]): string {
    const report = {
      generatedAt: new Date().toISOString(),
      totalPhotos: photos.length,
      verifiedPhotos: photos.filter(p => p.verified).length,
      photosWithLocation: photos.filter(p => p.metadata.location).length,
      categories: {
        before: photos.filter(p => p.category === "before").length,
        during: photos.filter(p => p.category === "during").length,
        after: photos.filter(p => p.category === "after").length,
        evidence: photos.filter(p => p.category === "evidence").length,
      },
      photos: photos.map(p => ({
        id: p.id,
        timestamp: p.metadata.timestamp,
        location: p.metadata.location ? {
          coordinates: `${p.metadata.location.latitude}, ${p.metadata.location.longitude}`,
          address: p.metadata.location.address,
        } : null,
        hash: p.metadata.hash,
        verified: p.verified,
        category: p.category,
        description: p.description,
      })),
    };

    return JSON.stringify(report, null, 2);
  }
}

// Exportar instância singleton
export const photoEvidenceService = PhotoEvidenceService.getInstance();
