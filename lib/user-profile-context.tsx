import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Tipos de perfil de usuário
export type UserProfileType = "owner" | "technician" | "manager" | "builder";

export interface UserProfile {
  type: UserProfileType;
  name: string;
  email: string;
  avatar?: string;
  // Dados específicos do técnico
  technicianData?: {
    id: string;
    company: string;
    specialties: string[];
    certifications: string[];
    assignedProperties: string[];
  };
  // Dados específicos do proprietário
  ownerData?: {
    propertyId: string;
    propertyName: string;
    unit: string;
  };
  // Dados específicos do síndico/administrador
  managerData?: {
    id: string;
    role: "sindico" | "administrador" | "zelador";
    properties: {
      id: string;
      name: string;
      units: number;
      address: string;
    }[];
    permissions: string[];
  };
  // Dados específicos da construtora
  builderData?: {
    id: string;
    companyName: string;
    cnpj: string;
    role: "engenheiro" | "mestre_obras" | "tecnico_seguranca" | "gestor_qualidade" | "admin";
    crea?: string;
    projects: {
      id: string;
      name: string;
      address: string;
      status: "planning" | "in_progress" | "finishing" | "delivered";
      totalUnits: number;
      completedUnits: number;
      startDate: string;
      expectedDelivery: string;
      currentPhase: string;
    }[];
    permissions: string[];
  };
}

interface UserProfileContextType {
  profile: UserProfile | null;
  profileType: UserProfileType | null;
  isLoading: boolean;
  setProfile: (profile: UserProfile) => Promise<void>;
  switchProfile: (type: UserProfileType) => Promise<void>;
  clearProfile: () => Promise<void>;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

const STORAGE_KEY = "@manualluxo:user_profile";

// Perfis de demonstração
export const DEMO_PROFILES: Record<UserProfileType, UserProfile> = {
  owner: {
    type: "owner",
    name: "Roberto Mendes",
    email: "roberto.mendes@email.com",
    ownerData: {
      propertyId: "prop-001",
      propertyName: "Edifício Grand Palais",
      unit: "Cobertura 2401 - Torre Norte",
    },
  },
  technician: {
    type: "technician",
    name: "João Silva",
    email: "joao.silva@hidrotech.com.br",
    technicianData: {
      id: "tech-001",
      company: "HidroTech Serviços",
      specialties: ["Hidráulica", "Elétrica", "Climatização"],
      certifications: ["CREA-SP 123456", "NR-10", "NR-35"],
      assignedProperties: ["Edifício Grand Palais", "Residencial Mont Blanc", "Torre Lumière"],
    },
  },
  manager: {
    type: "manager",
    name: "Carlos Andrade",
    email: "carlos.andrade@grandpalais.com.br",
    managerData: {
      id: "mgr-001",
      role: "sindico",
      properties: [
        {
          id: "prop-001",
          name: "Edifício Grand Palais",
          units: 48,
          address: "Av. Brigadeiro Faria Lima, 3500 - São Paulo",
        },
        {
          id: "prop-002",
          name: "Residencial Mont Blanc",
          units: 32,
          address: "Rua Oscar Freire, 1200 - São Paulo",
        },
        {
          id: "prop-003",
          name: "Torre Lumière",
          units: 64,
          address: "Av. Paulista, 2500 - São Paulo",
        },
      ],
      permissions: [
        "view_all_tickets",
        "manage_technicians",
        "view_analytics",
        "export_reports",
        "manage_maintenances",
        "view_dossier",
        "manage_users",
      ],
    },
  },
  builder: {
    type: "builder",
    name: "Eng. Marcos Oliveira",
    email: "marcos.oliveira@construtoraalpha.com.br",
    builderData: {
      id: "builder-001",
      companyName: "Construtora Alpha Premium",
      cnpj: "12.345.678/0001-90",
      role: "engenheiro",
      crea: "CREA-SP 987654",
      projects: [
        {
          id: "proj-001",
          name: "Edifício Grand Palais",
          address: "Av. Brigadeiro Faria Lima, 3500 - São Paulo",
          status: "finishing",
          totalUnits: 48,
          completedUnits: 42,
          startDate: "2022-03-15",
          expectedDelivery: "2025-06-30",
          currentPhase: "Acabamentos Finais",
        },
        {
          id: "proj-002",
          name: "Residencial Mont Blanc",
          address: "Rua Oscar Freire, 1200 - São Paulo",
          status: "in_progress",
          totalUnits: 32,
          completedUnits: 18,
          startDate: "2023-01-10",
          expectedDelivery: "2026-03-15",
          currentPhase: "Instalações Elétricas",
        },
        {
          id: "proj-003",
          name: "Torre Lumière",
          address: "Av. Paulista, 2500 - São Paulo",
          status: "planning",
          totalUnits: 64,
          completedUnits: 0,
          startDate: "2025-02-01",
          expectedDelivery: "2028-12-31",
          currentPhase: "Projeto Executivo",
        },
      ],
      permissions: [
        "manage_projects",
        "register_phases",
        "upload_documents",
        "manage_warranties",
        "register_invoices",
        "generate_manual",
        "view_analytics",
        "export_reports",
        "manage_team",
        "approve_phases",
      ],
    },
  },
};

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setProfileState(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const setProfile = async (newProfile: UserProfile) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newProfile));
      setProfileState(newProfile);
    } catch (error) {
      console.error("Error saving profile:", error);
      throw error;
    }
  };

  const switchProfile = async (type: UserProfileType) => {
    const newProfile = DEMO_PROFILES[type];
    await setProfile(newProfile);
  };

  const clearProfile = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setProfileState(null);
    } catch (error) {
      console.error("Error clearing profile:", error);
      throw error;
    }
  };

  return (
    <UserProfileContext.Provider
      value={{
        profile,
        profileType: profile?.type || null,
        isLoading,
        setProfile,
        switchProfile,
        clearProfile,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error("useUserProfile must be used within a UserProfileProvider");
  }
  return context;
}
