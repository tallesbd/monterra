import { describe, it, expect } from "vitest";

// Tipos do módulo de técnico AT
type PathologyCategory = "structural" | "hydraulic" | "electrical" | "finishes" | "waterproofing" | "other";
type PathologySeverity = "low" | "moderate" | "severe" | "critical";
type PathologyStatus = "reported" | "under_analysis" | "confirmed" | "in_repair" | "resolved" | "disputed";

type AsBuiltCategory = "hydraulic" | "electrical" | "hvac" | "finishes" | "structure";
type AsBuiltStatus = "draft" | "pending_review" | "approved" | "rejected";

type MaintenanceType = "preventive" | "corrective" | "predictive";
type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "overdue" | "cancelled";

interface PhotoMetadata {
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

interface EvidencePhoto {
  id: string;
  uri: string;
  metadata: PhotoMetadata;
  category: "before" | "during" | "after" | "evidence";
  description?: string;
  verified: boolean;
}

// Funções auxiliares para testes
function generateSimpleHash(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(8, "0").toUpperCase();
}

function validatePhotoMetadata(metadata: PhotoMetadata): boolean {
  if (!metadata.timestamp || !metadata.timestampISO) return false;
  if (metadata.location) {
    if (typeof metadata.location.latitude !== "number" || typeof metadata.location.longitude !== "number") {
      return false;
    }
    if (metadata.location.latitude < -90 || metadata.location.latitude > 90) return false;
    if (metadata.location.longitude < -180 || metadata.location.longitude > 180) return false;
  }
  return true;
}

function verifyPhotoIntegrity(photo: EvidencePhoto): boolean {
  if (!photo.metadata.hash) return false;
  const hashData = `${photo.uri}-${photo.metadata.timestampISO}-${photo.metadata.location?.latitude || 0}-${photo.metadata.location?.longitude || 0}`;
  const expectedHash = generateSimpleHash(hashData);
  return photo.metadata.hash === expectedHash;
}

describe("Photo Evidence Service", () => {
  it("should generate consistent hash for same data", () => {
    const data = "test-photo-uri-2025-01-01T00:00:00.000Z-0-0";
    const hash1 = generateSimpleHash(data);
    const hash2 = generateSimpleHash(data);
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(8);
  });

  it("should generate different hash for different data", () => {
    const hash1 = generateSimpleHash("data1");
    const hash2 = generateSimpleHash("data2");
    expect(hash1).not.toBe(hash2);
  });

  it("should validate photo metadata correctly", () => {
    const validMetadata: PhotoMetadata = {
      timestamp: "25 Dez 2025, 10:30:00",
      timestampISO: "2025-12-25T10:30:00.000Z",
      location: {
        latitude: -23.5505,
        longitude: -46.6333,
      },
    };
    expect(validatePhotoMetadata(validMetadata)).toBe(true);
  });

  it("should reject invalid latitude", () => {
    const invalidMetadata: PhotoMetadata = {
      timestamp: "25 Dez 2025, 10:30:00",
      timestampISO: "2025-12-25T10:30:00.000Z",
      location: {
        latitude: 100, // Invalid
        longitude: -46.6333,
      },
    };
    expect(validatePhotoMetadata(invalidMetadata)).toBe(false);
  });

  it("should reject invalid longitude", () => {
    const invalidMetadata: PhotoMetadata = {
      timestamp: "25 Dez 2025, 10:30:00",
      timestampISO: "2025-12-25T10:30:00.000Z",
      location: {
        latitude: -23.5505,
        longitude: 200, // Invalid
      },
    };
    expect(validatePhotoMetadata(invalidMetadata)).toBe(false);
  });

  it("should verify photo integrity correctly", () => {
    const timestampISO = "2025-12-25T10:30:00.000Z";
    const uri = "file:///test/photo.jpg";
    const lat = -23.5505;
    const lng = -46.6333;
    
    const hashData = `${uri}-${timestampISO}-${lat}-${lng}`;
    const hash = generateSimpleHash(hashData);

    const photo: EvidencePhoto = {
      id: "photo-1",
      uri,
      metadata: {
        timestamp: "25 Dez 2025, 10:30:00",
        timestampISO,
        location: { latitude: lat, longitude: lng },
        hash,
      },
      category: "evidence",
      verified: true,
    };

    expect(verifyPhotoIntegrity(photo)).toBe(true);
  });

  it("should detect tampered photo", () => {
    const photo: EvidencePhoto = {
      id: "photo-1",
      uri: "file:///test/photo.jpg",
      metadata: {
        timestamp: "25 Dez 2025, 10:30:00",
        timestampISO: "2025-12-25T10:30:00.000Z",
        location: { latitude: -23.5505, longitude: -46.6333 },
        hash: "TAMPERED1", // Wrong hash
      },
      category: "evidence",
      verified: true,
    };

    expect(verifyPhotoIntegrity(photo)).toBe(false);
  });
});

describe("Pathology System", () => {
  const VALID_CATEGORIES: PathologyCategory[] = ["structural", "hydraulic", "electrical", "finishes", "waterproofing", "other"];
  const VALID_SEVERITIES: PathologySeverity[] = ["low", "moderate", "severe", "critical"];
  const VALID_STATUSES: PathologyStatus[] = ["reported", "under_analysis", "confirmed", "in_repair", "resolved", "disputed"];

  it("should have all required pathology categories", () => {
    expect(VALID_CATEGORIES).toContain("structural");
    expect(VALID_CATEGORIES).toContain("hydraulic");
    expect(VALID_CATEGORIES).toContain("waterproofing");
    expect(VALID_CATEGORIES).toHaveLength(6);
  });

  it("should have all required severity levels", () => {
    expect(VALID_SEVERITIES).toContain("low");
    expect(VALID_SEVERITIES).toContain("critical");
    expect(VALID_SEVERITIES).toHaveLength(4);
  });

  it("should have all required status values", () => {
    expect(VALID_STATUSES).toContain("reported");
    expect(VALID_STATUSES).toContain("disputed");
    expect(VALID_STATUSES).toHaveLength(6);
  });

  it("should validate pathology requires minimum 2 photos", () => {
    const validatePathology = (photosCount: number) => photosCount >= 2;
    expect(validatePathology(0)).toBe(false);
    expect(validatePathology(1)).toBe(false);
    expect(validatePathology(2)).toBe(true);
    expect(validatePathology(5)).toBe(true);
  });
});

describe("As-Built System", () => {
  const VALID_CATEGORIES: AsBuiltCategory[] = ["hydraulic", "electrical", "hvac", "finishes", "structure"];
  const VALID_STATUSES: AsBuiltStatus[] = ["draft", "pending_review", "approved", "rejected"];

  it("should have all required as-built categories", () => {
    expect(VALID_CATEGORIES).toContain("hydraulic");
    expect(VALID_CATEGORIES).toContain("hvac");
    expect(VALID_CATEGORIES).toContain("structure");
    expect(VALID_CATEGORIES).toHaveLength(5);
  });

  it("should have all required status values", () => {
    expect(VALID_STATUSES).toContain("draft");
    expect(VALID_STATUSES).toContain("approved");
    expect(VALID_STATUSES).toHaveLength(4);
  });

  it("should validate as-built requires at least 1 photo", () => {
    const validateAsBuilt = (photosCount: number) => photosCount >= 1;
    expect(validateAsBuilt(0)).toBe(false);
    expect(validateAsBuilt(1)).toBe(true);
    expect(validateAsBuilt(3)).toBe(true);
  });

  it("should validate as-built requires title", () => {
    const validateTitle = (title: string) => title.trim().length > 0;
    expect(validateTitle("")).toBe(false);
    expect(validateTitle("   ")).toBe(false);
    expect(validateTitle("Instalação de ponto de água")).toBe(true);
  });
});

describe("Maintenance System", () => {
  const VALID_TYPES: MaintenanceType[] = ["preventive", "corrective", "predictive"];
  const VALID_STATUSES: MaintenanceStatus[] = ["scheduled", "in_progress", "completed", "overdue", "cancelled"];

  it("should have all required maintenance types", () => {
    expect(VALID_TYPES).toContain("preventive");
    expect(VALID_TYPES).toContain("corrective");
    expect(VALID_TYPES).toContain("predictive");
    expect(VALID_TYPES).toHaveLength(3);
  });

  it("should have all required status values", () => {
    expect(VALID_STATUSES).toContain("scheduled");
    expect(VALID_STATUSES).toContain("overdue");
    expect(VALID_STATUSES).toHaveLength(5);
  });

  it("should detect overdue maintenance tasks", () => {
    const isOverdue = (scheduledDate: Date, status: MaintenanceStatus) => {
      if (status === "completed" || status === "cancelled") return false;
      return scheduledDate < new Date();
    };

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 30); // 30 dias atrás
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30); // 30 dias no futuro

    expect(isOverdue(pastDate, "scheduled")).toBe(true);
    expect(isOverdue(futureDate, "scheduled")).toBe(false);
    expect(isOverdue(pastDate, "completed")).toBe(false);
  });

  it("should calculate maintenance statistics correctly", () => {
    const tasks = [
      { status: "scheduled" as MaintenanceStatus },
      { status: "scheduled" as MaintenanceStatus },
      { status: "in_progress" as MaintenanceStatus },
      { status: "completed" as MaintenanceStatus },
      { status: "overdue" as MaintenanceStatus },
    ];

    const stats = {
      total: tasks.length,
      scheduled: tasks.filter(t => t.status === "scheduled").length,
      inProgress: tasks.filter(t => t.status === "in_progress").length,
      completed: tasks.filter(t => t.status === "completed").length,
      overdue: tasks.filter(t => t.status === "overdue").length,
    };

    expect(stats.total).toBe(5);
    expect(stats.scheduled).toBe(2);
    expect(stats.inProgress).toBe(1);
    expect(stats.completed).toBe(1);
    expect(stats.overdue).toBe(1);
  });
});

describe("User Profile System", () => {
  type UserRole = "owner" | "technician";

  it("should validate user roles", () => {
    const validRoles: UserRole[] = ["owner", "technician"];
    expect(validRoles).toContain("owner");
    expect(validRoles).toContain("technician");
    expect(validRoles).toHaveLength(2);
  });

  it("should determine correct navigation based on role", () => {
    const getInitialRoute = (role: UserRole) => {
      return role === "owner" ? "/(tabs)" : "/(technician)";
    };

    expect(getInitialRoute("owner")).toBe("/(tabs)");
    expect(getInitialRoute("technician")).toBe("/(technician)");
  });
});
