/**
 * Configuração de Autenticação e Credenciais Master
 * 
 * Este arquivo contém as configurações de acesso para usuários master
 * que podem acessar o sistema sem OAuth durante a fase de implantação.
 */

export interface MasterCredential {
  email: string;
  passwordHash: string; // Em produção, usar bcrypt hash
  role: "developer" | "admin" | "manager";
  builderId?: number;
  builderCode: string;
  permissions: string[];
}

// Credenciais Master para implantação
// NOTA: Em produção, estas credenciais devem estar no banco de dados com hash bcrypt
export const MASTER_CREDENTIALS: MasterCredential[] = [
  {
    email: "admin@manualdeluxe.com",
    passwordHash: "ManualDeluxe@2026!", // TODO: Substituir por hash bcrypt
    role: "developer",
    builderCode: "PILOTO-001",
    permissions: ["all"],
  },
  {
    email: "talles.afonso@terrazzas.com.br",
    passwordHash: "Terrazzas@2026!", // TODO: Substituir por hash bcrypt
    role: "developer",
    builderCode: "TERRAZZAS-2026",
    permissions: ["all"],
  },
];

// Códigos de construtoras válidos para solicitação de acesso
export const VALID_BUILDER_CODES = [
  "PILOTO-001",
  "DEMO-2026",
  "TERRAZZAS-2026",
];

// Validar código de construtora
export function isValidBuilderCode(code: string): boolean {
  return VALID_BUILDER_CODES.includes(code.toUpperCase());
}

// Buscar credencial master por email
export function getMasterCredential(email: string): MasterCredential | null {
  const credential = MASTER_CREDENTIALS.find(
    (c) => c.email.toLowerCase() === email.toLowerCase()
  );
  return credential || null;
}

// Validar login master (simplificado - em produção usar bcrypt.compare)
export function validateMasterLogin(
  email: string,
  password: string
): { valid: boolean; credential?: MasterCredential } {
  const credential = getMasterCredential(email);
  
  if (!credential) {
    return { valid: false };
  }
  
  // TODO: Em produção, usar bcrypt.compare(password, credential.passwordHash)
  if (credential.passwordHash === password) {
    return { valid: true, credential };
  }
  
  return { valid: false };
}

// Configuração de bloqueio de tentativas
export const LOGIN_ATTEMPT_CONFIG = {
  maxAttempts: 5,
  lockoutMinutes: 5,
};

// Armazenamento de tentativas (em produção, usar Redis ou banco de dados)
const loginAttempts: Map<string, { count: number; lockedUntil?: Date }> = new Map();

export function checkLoginAttempts(email: string): {
  allowed: boolean;
  remainingAttempts: number;
  lockedUntil?: Date;
} {
  const key = email.toLowerCase();
  const attempts = loginAttempts.get(key);
  
  if (!attempts) {
    return { allowed: true, remainingAttempts: LOGIN_ATTEMPT_CONFIG.maxAttempts };
  }
  
  if (attempts.lockedUntil && new Date() < attempts.lockedUntil) {
    return {
      allowed: false,
      remainingAttempts: 0,
      lockedUntil: attempts.lockedUntil,
    };
  }
  
  // Reset se o bloqueio expirou
  if (attempts.lockedUntil && new Date() >= attempts.lockedUntil) {
    loginAttempts.delete(key);
    return { allowed: true, remainingAttempts: LOGIN_ATTEMPT_CONFIG.maxAttempts };
  }
  
  const remaining = LOGIN_ATTEMPT_CONFIG.maxAttempts - attempts.count;
  return { allowed: remaining > 0, remainingAttempts: Math.max(0, remaining) };
}

export function recordFailedAttempt(email: string): void {
  const key = email.toLowerCase();
  const attempts = loginAttempts.get(key) || { count: 0 };
  
  attempts.count++;
  
  if (attempts.count >= LOGIN_ATTEMPT_CONFIG.maxAttempts) {
    attempts.lockedUntil = new Date(
      Date.now() + LOGIN_ATTEMPT_CONFIG.lockoutMinutes * 60 * 1000
    );
  }
  
  loginAttempts.set(key, attempts);
}

export function clearLoginAttempts(email: string): void {
  loginAttempts.delete(email.toLowerCase());
}
