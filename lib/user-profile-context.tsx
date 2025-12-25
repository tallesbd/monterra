import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Tipos de perfil de usuário
export type UserProfileType = "owner" | "technician";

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
