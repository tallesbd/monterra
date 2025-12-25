import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

// Tipos para o sistema de assinatura digital
export type CertificateType = "A1" | "A3";
export type SignatureStatus = "valid" | "invalid" | "expired" | "revoked" | "pending";

export interface DigitalCertificate {
  id: string;
  type: CertificateType;
  subject: {
    commonName: string;
    organization?: string;
    organizationalUnit?: string;
    country: string;
    state?: string;
    locality?: string;
    email?: string;
    cpf?: string;
    cnpj?: string;
  };
  issuer: {
    commonName: string;
    organization: string;
    country: string;
  };
  serialNumber: string;
  validFrom: string;
  validTo: string;
  thumbprint: string;
  publicKey: string;
  isValid: boolean;
  createdAt: string;
}

export interface DigitalSignature {
  id: string;
  documentId: string;
  documentType: "dossier" | "checklist" | "report" | "asbuilt" | "pathology";
  documentHash: string;
  certificateId: string;
  certificateThumbprint: string;
  signerName: string;
  signerCpfCnpj: string;
  signedAt: string;
  timestamp: {
    value: string;
    authority: string;
    hash: string;
  };
  status: SignatureStatus;
  verificationUrl: string;
  qrCode: string;
}

export interface SignatureVerification {
  isValid: boolean;
  status: SignatureStatus;
  message: string;
  details: {
    documentIntegrity: boolean;
    certificateValid: boolean;
    timestampValid: boolean;
    notRevoked: boolean;
  };
  signature?: DigitalSignature;
  certificate?: DigitalCertificate;
}

// Chaves de armazenamento
const STORAGE_KEYS = {
  CERTIFICATES: "@manualluxo/certificates",
  SIGNATURES: "@manualluxo/signatures",
  PENDING_SIGNATURES: "@manualluxo/pending_signatures",
};

// Autoridades Certificadoras ICP-Brasil (simuladas para demonstração)
const CERTIFICATE_AUTHORITIES = [
  { name: "AC Certisign", oid: "2.16.76.1.2.3.1" },
  { name: "AC Serasa", oid: "2.16.76.1.2.3.2" },
  { name: "AC Valid", oid: "2.16.76.1.2.3.3" },
  { name: "AC Safeweb", oid: "2.16.76.1.2.3.4" },
  { name: "AC Soluti", oid: "2.16.76.1.2.3.5" },
];

// ==================== GERENCIAMENTO DE CERTIFICADOS ====================

// Gerar ID único
function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// Obter certificados salvos
export async function getCertificates(): Promise<DigitalCertificate[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CERTIFICATES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("[DigitalSignature] Erro ao obter certificados:", error);
    return [];
  }
}

// Obter certificado por ID
export async function getCertificateById(id: string): Promise<DigitalCertificate | null> {
  const certificates = await getCertificates();
  return certificates.find(c => c.id === id) || null;
}

// Salvar certificado
export async function saveCertificate(certificate: Omit<DigitalCertificate, "id" | "createdAt">): Promise<DigitalCertificate> {
  try {
    const certificates = await getCertificates();
    
    const newCertificate: DigitalCertificate = {
      ...certificate,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    
    certificates.push(newCertificate);
    await AsyncStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(certificates));
    
    return newCertificate;
  } catch (error) {
    console.error("[DigitalSignature] Erro ao salvar certificado:", error);
    throw error;
  }
}

// Remover certificado
export async function removeCertificate(id: string): Promise<void> {
  try {
    const certificates = await getCertificates();
    const filtered = certificates.filter(c => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(filtered));
  } catch (error) {
    console.error("[DigitalSignature] Erro ao remover certificado:", error);
    throw error;
  }
}

// Validar certificado
export async function validateCertificate(certificate: DigitalCertificate): Promise<{
  isValid: boolean;
  errors: string[];
}> {
  const errors: string[] = [];
  
  // Verificar data de validade
  const now = new Date();
  const validFrom = new Date(certificate.validFrom);
  const validTo = new Date(certificate.validTo);
  
  if (now < validFrom) {
    errors.push("Certificado ainda não está válido");
  }
  
  if (now > validTo) {
    errors.push("Certificado expirado");
  }
  
  // Verificar campos obrigatórios
  if (!certificate.subject.commonName) {
    errors.push("Nome do titular não informado");
  }
  
  if (!certificate.subject.cpf && !certificate.subject.cnpj) {
    errors.push("CPF ou CNPJ não informado");
  }
  
  // Verificar thumbprint
  if (!certificate.thumbprint || certificate.thumbprint.length < 40) {
    errors.push("Thumbprint do certificado inválido");
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ==================== ASSINATURA DIGITAL ====================

// Gerar hash do documento
export async function generateDocumentHash(content: string): Promise<string> {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    content
  );
  return hash;
}

// Assinar documento
export async function signDocument(
  documentId: string,
  documentType: DigitalSignature["documentType"],
  documentContent: string,
  certificateId: string
): Promise<DigitalSignature> {
  try {
    // Obter certificado
    const certificate = await getCertificateById(certificateId);
    if (!certificate) {
      throw new Error("Certificado não encontrado");
    }
    
    // Validar certificado
    const validation = await validateCertificate(certificate);
    if (!validation.isValid) {
      throw new Error(`Certificado inválido: ${validation.errors.join(", ")}`);
    }
    
    // Gerar hash do documento
    const documentHash = await generateDocumentHash(documentContent);
    
    // Gerar timestamp (simulado - em produção, usar TSA real)
    const timestamp = {
      value: new Date().toISOString(),
      authority: "TSA ICP-Brasil",
      hash: await generateDocumentHash(`${documentHash}${Date.now()}`),
    };
    
    // Gerar URL de verificação
    const signatureId = generateId();
    const verificationUrl = `https://verificador.manualluxo.com.br/assinatura/${signatureId}`;
    
    // Gerar QR Code data (URL encoded)
    const qrCode = `MANUALLUXO:SIG:${signatureId}:${documentHash.substring(0, 16)}`;
    
    // Criar assinatura
    const signature: DigitalSignature = {
      id: signatureId,
      documentId,
      documentType,
      documentHash,
      certificateId: certificate.id,
      certificateThumbprint: certificate.thumbprint,
      signerName: certificate.subject.commonName,
      signerCpfCnpj: certificate.subject.cpf || certificate.subject.cnpj || "",
      signedAt: new Date().toISOString(),
      timestamp,
      status: "valid",
      verificationUrl,
      qrCode,
    };
    
    // Salvar assinatura
    await saveSignature(signature);
    
    return signature;
  } catch (error) {
    console.error("[DigitalSignature] Erro ao assinar documento:", error);
    throw error;
  }
}

// Salvar assinatura
async function saveSignature(signature: DigitalSignature): Promise<void> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SIGNATURES);
    const signatures: DigitalSignature[] = data ? JSON.parse(data) : [];
    signatures.push(signature);
    await AsyncStorage.setItem(STORAGE_KEYS.SIGNATURES, JSON.stringify(signatures));
  } catch (error) {
    console.error("[DigitalSignature] Erro ao salvar assinatura:", error);
    throw error;
  }
}

// Obter assinaturas de um documento
export async function getDocumentSignatures(documentId: string): Promise<DigitalSignature[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SIGNATURES);
    const signatures: DigitalSignature[] = data ? JSON.parse(data) : [];
    return signatures.filter(s => s.documentId === documentId);
  } catch (error) {
    console.error("[DigitalSignature] Erro ao obter assinaturas:", error);
    return [];
  }
}

// Obter assinatura por ID
export async function getSignatureById(id: string): Promise<DigitalSignature | null> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SIGNATURES);
    const signatures: DigitalSignature[] = data ? JSON.parse(data) : [];
    return signatures.find(s => s.id === id) || null;
  } catch (error) {
    console.error("[DigitalSignature] Erro ao obter assinatura:", error);
    return null;
  }
}

// ==================== VERIFICAÇÃO DE ASSINATURA ====================

// Verificar assinatura
export async function verifySignature(
  signatureId: string,
  documentContent?: string
): Promise<SignatureVerification> {
  try {
    // Obter assinatura
    const signature = await getSignatureById(signatureId);
    if (!signature) {
      return {
        isValid: false,
        status: "invalid",
        message: "Assinatura não encontrada",
        details: {
          documentIntegrity: false,
          certificateValid: false,
          timestampValid: false,
          notRevoked: false,
        },
      };
    }
    
    // Obter certificado
    const certificate = await getCertificateById(signature.certificateId);
    
    // Verificar integridade do documento (se conteúdo fornecido)
    let documentIntegrity = true;
    if (documentContent) {
      const currentHash = await generateDocumentHash(documentContent);
      documentIntegrity = currentHash === signature.documentHash;
    }
    
    // Verificar validade do certificado
    let certificateValid = false;
    if (certificate) {
      const validation = await validateCertificate(certificate);
      certificateValid = validation.isValid;
    }
    
    // Verificar timestamp (simplificado)
    const timestampValid = !!signature.timestamp.value && !!signature.timestamp.hash;
    
    // Verificar revogação (simulado - em produção, consultar CRL/OCSP)
    const notRevoked = signature.status !== "revoked";
    
    // Determinar status final
    const isValid = documentIntegrity && certificateValid && timestampValid && notRevoked;
    
    let status: SignatureStatus = "valid";
    let message = "Assinatura válida";
    
    if (!documentIntegrity) {
      status = "invalid";
      message = "Documento foi alterado após a assinatura";
    } else if (!certificateValid) {
      status = "expired";
      message = "Certificado expirado ou inválido";
    } else if (!notRevoked) {
      status = "revoked";
      message = "Certificado foi revogado";
    }
    
    return {
      isValid,
      status,
      message,
      details: {
        documentIntegrity,
        certificateValid,
        timestampValid,
        notRevoked,
      },
      signature,
      certificate: certificate || undefined,
    };
  } catch (error) {
    console.error("[DigitalSignature] Erro ao verificar assinatura:", error);
    return {
      isValid: false,
      status: "invalid",
      message: "Erro ao verificar assinatura",
      details: {
        documentIntegrity: false,
        certificateValid: false,
        timestampValid: false,
        notRevoked: false,
      },
    };
  }
}

// ==================== RELATÓRIO DE AUTENTICIDADE ====================

export interface AuthenticityReport {
  documentId: string;
  documentType: string;
  generatedAt: string;
  signatures: {
    signature: DigitalSignature;
    verification: SignatureVerification;
  }[];
  qrCodeData: string;
  verificationUrl: string;
  summary: {
    totalSignatures: number;
    validSignatures: number;
    invalidSignatures: number;
  };
}

// Gerar relatório de autenticidade
export async function generateAuthenticityReport(
  documentId: string,
  documentType: string,
  documentContent?: string
): Promise<AuthenticityReport> {
  const signatures = await getDocumentSignatures(documentId);
  
  const signatureVerifications = await Promise.all(
    signatures.map(async (signature) => ({
      signature,
      verification: await verifySignature(signature.id, documentContent),
    }))
  );
  
  const validCount = signatureVerifications.filter(sv => sv.verification.isValid).length;
  
  const reportId = generateId();
  const verificationUrl = `https://verificador.manualluxo.com.br/documento/${documentId}`;
  const qrCodeData = `MANUALLUXO:DOC:${documentId}:${signatures.length}:${validCount}`;
  
  return {
    documentId,
    documentType,
    generatedAt: new Date().toISOString(),
    signatures: signatureVerifications,
    qrCodeData,
    verificationUrl,
    summary: {
      totalSignatures: signatures.length,
      validSignatures: validCount,
      invalidSignatures: signatures.length - validCount,
    },
  };
}

// ==================== UTILITÁRIOS ====================

// Formatar CPF
export function formatCpf(cpf: string): string {
  const cleaned = cpf.replace(/\D/g, "");
  return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

// Formatar CNPJ
export function formatCnpj(cnpj: string): string {
  const cleaned = cnpj.replace(/\D/g, "");
  return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
}

// Validar CPF
export function validateCpf(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, "");
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;
  
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned[9])) return false;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned[10])) return false;
  
  return true;
}

// Obter lista de autoridades certificadoras
export function getCertificateAuthorities() {
  return CERTIFICATE_AUTHORITIES;
}

// ==================== EXPORTAÇÕES ====================

export const DigitalSignatureService = {
  // Certificados
  getCertificates,
  getCertificateById,
  saveCertificate,
  removeCertificate,
  validateCertificate,
  
  // Assinatura
  generateDocumentHash,
  signDocument,
  getDocumentSignatures,
  getSignatureById,
  
  // Verificação
  verifySignature,
  generateAuthenticityReport,
  
  // Utilitários
  formatCpf,
  formatCnpj,
  validateCpf,
  getCertificateAuthorities,
};

export default DigitalSignatureService;
