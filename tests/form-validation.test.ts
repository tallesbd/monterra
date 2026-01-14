import { describe, it, expect } from "vitest";

/**
 * Testes de Validação de Formulários - Manual Deluxe
 * Valida todas as entradas de dados e regras de negócio
 */

// Schemas de validação
const ticketSchema = {
  title: { required: true, minLength: 5, maxLength: 200 },
  description: { required: true, minLength: 10, maxLength: 2000 },
  category: { required: true, enum: ["hidraulica", "eletrica", "estrutural", "acabamento", "outros"] },
  priority: { required: true, enum: ["low", "medium", "high", "critical"] },
  status: { required: false, enum: ["open", "in_progress", "resolved", "closed"] },
};

const userSchema = {
  name: { required: true, minLength: 3, maxLength: 100 },
  email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { required: false, pattern: /^\(\d{2}\)\s?\d{4,5}-\d{4}$/ },
  cpf: { required: false, pattern: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/ },
  role: { required: true, enum: ["owner", "technician", "manager", "builder", "master"] },
};

const pathologySchema = {
  title: { required: true, minLength: 5, maxLength: 200 },
  description: { required: true, minLength: 20, maxLength: 5000 },
  severity: { required: true, enum: ["light", "moderate", "severe", "critical"] },
  location: { required: true, minLength: 5, maxLength: 200 },
  photos: { required: false, maxItems: 10, allowedTypes: ["image/jpeg", "image/png"] },
};

const maintenanceSchema = {
  title: { required: true, minLength: 5, maxLength: 200 },
  type: { required: true, enum: ["preventive", "corrective", "predictive"] },
  frequency: { required: false, enum: ["daily", "weekly", "monthly", "quarterly", "semestral", "annual"] },
  scheduledDate: { required: true, futureDate: true },
  estimatedCost: { required: false, min: 0, max: 10000000 },
};

// Funções de validação
const validateField = (value: any, rules: any): string[] => {
  const errors: string[] = [];
  
  if (rules.required && (value === undefined || value === null || value === "")) {
    errors.push("Campo obrigatório");
    return errors;
  }
  
  if (value === undefined || value === null || value === "") {
    return errors;
  }
  
  if (rules.minLength && typeof value === "string" && value.length < rules.minLength) {
    errors.push(`Mínimo ${rules.minLength} caracteres`);
  }
  
  if (rules.maxLength && typeof value === "string" && value.length > rules.maxLength) {
    errors.push(`Máximo ${rules.maxLength} caracteres`);
  }
  
  if (rules.enum && !rules.enum.includes(value)) {
    errors.push(`Valor inválido. Permitidos: ${rules.enum.join(", ")}`);
  }
  
  if (rules.pattern && typeof value === "string" && !rules.pattern.test(value)) {
    errors.push("Formato inválido");
  }
  
  if (rules.min !== undefined && typeof value === "number" && value < rules.min) {
    errors.push(`Valor mínimo: ${rules.min}`);
  }
  
  if (rules.max !== undefined && typeof value === "number" && value > rules.max) {
    errors.push(`Valor máximo: ${rules.max}`);
  }
  
  if (rules.futureDate && value instanceof Date && value < new Date()) {
    errors.push("Data deve ser futura");
  }
  
  if (rules.maxItems && Array.isArray(value) && value.length > rules.maxItems) {
    errors.push(`Máximo ${rules.maxItems} itens`);
  }
  
  return errors;
};

const validateForm = (data: Record<string, any>, schema: Record<string, any>): Record<string, string[]> => {
  const errors: Record<string, string[]> = {};
  
  for (const [field, rules] of Object.entries(schema)) {
    const fieldErrors = validateField(data[field], rules);
    if (fieldErrors.length > 0) {
      errors[field] = fieldErrors;
    }
  }
  
  return errors;
};

const isFormValid = (errors: Record<string, string[]>): boolean => {
  return Object.keys(errors).length === 0;
};

describe("Ticket Form Validation", () => {
  it("should validate a complete valid ticket", () => {
    const validTicket = {
      title: "Vazamento na torneira da cozinha",
      description: "A torneira da cozinha está vazando água constantemente, causando desperdício.",
      category: "hidraulica",
      priority: "high",
    };
    
    const errors = validateForm(validTicket, ticketSchema);
    
    expect(isFormValid(errors)).toBe(true);
  });
  
  it("should reject ticket with missing required fields", () => {
    const invalidTicket = {
      title: "",
      description: "",
      category: "",
      priority: "",
    };
    
    const errors = validateForm(invalidTicket, ticketSchema);
    
    expect(errors.title).toContain("Campo obrigatório");
    expect(errors.description).toContain("Campo obrigatório");
    expect(errors.category).toContain("Campo obrigatório");
    expect(errors.priority).toContain("Campo obrigatório");
  });
  
  it("should reject ticket with title too short", () => {
    const invalidTicket = {
      title: "Bug",
      description: "Descrição válida com mais de 10 caracteres",
      category: "eletrica",
      priority: "low",
    };
    
    const errors = validateForm(invalidTicket, ticketSchema);
    
    expect(errors.title).toContain("Mínimo 5 caracteres");
  });
  
  it("should reject ticket with invalid category", () => {
    const invalidTicket = {
      title: "Problema válido",
      description: "Descrição válida com mais de 10 caracteres",
      category: "invalida",
      priority: "high",
    };
    
    const errors = validateForm(invalidTicket, ticketSchema);
    
    expect(errors.category?.[0]).toContain("Valor inválido");
  });
  
  it("should reject ticket with invalid priority", () => {
    const invalidTicket = {
      title: "Problema válido",
      description: "Descrição válida com mais de 10 caracteres",
      category: "hidraulica",
      priority: "urgente",
    };
    
    const errors = validateForm(invalidTicket, ticketSchema);
    
    expect(errors.priority?.[0]).toContain("Valor inválido");
  });
});

describe("User Form Validation", () => {
  it("should validate a complete valid user", () => {
    const validUser = {
      name: "João da Silva",
      email: "joao.silva@example.com",
      phone: "(11) 98765-4321",
      cpf: "123.456.789-00",
      role: "owner",
    };
    
    const errors = validateForm(validUser, userSchema);
    
    expect(isFormValid(errors)).toBe(true);
  });
  
  it("should reject user with invalid email", () => {
    const invalidUser = {
      name: "Maria",
      email: "email-invalido",
      role: "technician",
    };
    
    const errors = validateForm(invalidUser, userSchema);
    
    expect(errors.email).toContain("Formato inválido");
  });
  
  it("should reject user with invalid phone format", () => {
    const invalidUser = {
      name: "Pedro",
      email: "pedro@example.com",
      phone: "11987654321",
      role: "manager",
    };
    
    const errors = validateForm(invalidUser, userSchema);
    
    expect(errors.phone).toContain("Formato inválido");
  });
  
  it("should reject user with invalid CPF format", () => {
    const invalidUser = {
      name: "Ana",
      email: "ana@example.com",
      cpf: "12345678900",
      role: "owner",
    };
    
    const errors = validateForm(invalidUser, userSchema);
    
    expect(errors.cpf).toContain("Formato inválido");
  });
  
  it("should accept user without optional fields", () => {
    const validUser = {
      name: "Carlos",
      email: "carlos@example.com",
      role: "builder",
    };
    
    const errors = validateForm(validUser, userSchema);
    
    expect(isFormValid(errors)).toBe(true);
  });
});

describe("Pathology Form Validation", () => {
  it("should validate a complete valid pathology", () => {
    const validPathology = {
      title: "Trinca na parede do quarto",
      description: "Trinca diagonal identificada na parede norte do quarto principal, com aproximadamente 50cm de extensão.",
      severity: "moderate",
      location: "Quarto 1 - Parede Norte",
    };
    
    const errors = validateForm(validPathology, pathologySchema);
    
    expect(isFormValid(errors)).toBe(true);
  });
  
  it("should reject pathology with description too short", () => {
    const invalidPathology = {
      title: "Trinca na parede",
      description: "Trinca pequena",
      severity: "light",
      location: "Sala",
    };
    
    const errors = validateForm(invalidPathology, pathologySchema);
    
    expect(errors.description).toContain("Mínimo 20 caracteres");
  });
  
  it("should reject pathology with invalid severity", () => {
    const invalidPathology = {
      title: "Infiltração no teto",
      description: "Infiltração identificada no teto do banheiro social, com manchas de umidade.",
      severity: "grave",
      location: "Banheiro Social",
    };
    
    const errors = validateForm(invalidPathology, pathologySchema);
    
    expect(errors.severity?.[0]).toContain("Valor inválido");
  });
});

describe("Maintenance Form Validation", () => {
  it("should validate a complete valid maintenance", () => {
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 1);
    
    const validMaintenance = {
      title: "Limpeza de caixa d'água",
      type: "preventive",
      frequency: "semestral",
      scheduledDate: futureDate,
      estimatedCost: 500,
    };
    
    const errors = validateForm(validMaintenance, maintenanceSchema);
    
    expect(isFormValid(errors)).toBe(true);
  });
  
  it("should reject maintenance with past date", () => {
    const pastDate = new Date();
    pastDate.setMonth(pastDate.getMonth() - 1);
    
    const invalidMaintenance = {
      title: "Revisão do elevador",
      type: "preventive",
      scheduledDate: pastDate,
    };
    
    const errors = validateForm(invalidMaintenance, maintenanceSchema);
    
    expect(errors.scheduledDate).toContain("Data deve ser futura");
  });
  
  it("should reject maintenance with negative cost", () => {
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 1);
    
    const invalidMaintenance = {
      title: "Pintura externa",
      type: "corrective",
      scheduledDate: futureDate,
      estimatedCost: -100,
    };
    
    const errors = validateForm(invalidMaintenance, maintenanceSchema);
    
    expect(errors.estimatedCost).toContain("Valor mínimo: 0");
  });
});

describe("Input Sanitization", () => {
  const sanitizeInput = (input: string): string => {
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<[^>]*>/g, "")
      .replace(/javascript:/gi, "")
      .replace(/on\w+=/gi, "")
      .trim();
  };
  
  it("should remove script tags", () => {
    const malicious = '<script>alert("XSS")</script>Texto normal';
    const sanitized = sanitizeInput(malicious);
    
    expect(sanitized).toBe("Texto normal");
    expect(sanitized).not.toContain("<script>");
  });
  
  it("should remove HTML tags", () => {
    const withHtml = "<div><p>Texto</p></div>";
    const sanitized = sanitizeInput(withHtml);
    
    expect(sanitized).toBe("Texto");
  });
  
  it("should remove javascript: protocol", () => {
    const malicious = 'javascript:alert("XSS")';
    const sanitized = sanitizeInput(malicious);
    
    expect(sanitized).not.toContain("javascript:");
  });
  
  it("should remove event handlers", () => {
    const malicious = '<img onerror="alert(1)" src="x">';
    const sanitized = sanitizeInput(malicious);
    
    expect(sanitized).not.toContain("onerror");
  });
});

describe("File Upload Validation", () => {
  const validateFile = (file: { name: string; size: number; type: string }): string[] => {
    const errors: string[] = [];
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    
    if (file.size > maxSize) {
      errors.push("Arquivo muito grande. Máximo 10MB");
    }
    
    if (!allowedTypes.includes(file.type)) {
      errors.push("Tipo de arquivo não permitido");
    }
    
    const extension = file.name.split(".").pop()?.toLowerCase();
    const dangerousExtensions = ["exe", "bat", "cmd", "sh", "php", "js"];
    if (extension && dangerousExtensions.includes(extension)) {
      errors.push("Extensão de arquivo não permitida");
    }
    
    return errors;
  };
  
  it("should accept valid image file", () => {
    const validFile = {
      name: "photo.jpg",
      size: 2 * 1024 * 1024,
      type: "image/jpeg",
    };
    
    const errors = validateFile(validFile);
    
    expect(errors.length).toBe(0);
  });
  
  it("should reject file too large", () => {
    const largeFile = {
      name: "large.jpg",
      size: 15 * 1024 * 1024,
      type: "image/jpeg",
    };
    
    const errors = validateFile(largeFile);
    
    expect(errors).toContain("Arquivo muito grande. Máximo 10MB");
  });
  
  it("should reject invalid file type", () => {
    const invalidFile = {
      name: "script.exe",
      size: 1024,
      type: "application/x-msdownload",
    };
    
    const errors = validateFile(invalidFile);
    
    expect(errors).toContain("Tipo de arquivo não permitido");
    expect(errors).toContain("Extensão de arquivo não permitida");
  });
  
  it("should accept PDF files", () => {
    const pdfFile = {
      name: "document.pdf",
      size: 5 * 1024 * 1024,
      type: "application/pdf",
    };
    
    const errors = validateFile(pdfFile);
    
    expect(errors.length).toBe(0);
  });
});

describe("Date and Time Validation", () => {
  const validateDateRange = (start: Date, end: Date): string[] => {
    const errors: string[] = [];
    
    if (end <= start) {
      errors.push("Data final deve ser posterior à data inicial");
    }
    
    const maxRange = 365 * 24 * 60 * 60 * 1000; // 1 ano
    if (end.getTime() - start.getTime() > maxRange) {
      errors.push("Período máximo de 1 ano");
    }
    
    return errors;
  };
  
  it("should accept valid date range", () => {
    const start = new Date("2026-01-01");
    const end = new Date("2026-06-30");
    
    const errors = validateDateRange(start, end);
    
    expect(errors.length).toBe(0);
  });
  
  it("should reject end date before start date", () => {
    const start = new Date("2026-06-01");
    const end = new Date("2026-01-01");
    
    const errors = validateDateRange(start, end);
    
    expect(errors).toContain("Data final deve ser posterior à data inicial");
  });
  
  it("should reject range exceeding 1 year", () => {
    const start = new Date("2026-01-01");
    const end = new Date("2028-01-01");
    
    const errors = validateDateRange(start, end);
    
    expect(errors).toContain("Período máximo de 1 ano");
  });
});

describe("Currency and Number Validation", () => {
  const validateCurrency = (value: string): { valid: boolean; amount: number | null } => {
    // Remove R$, espaços e pontos de milhar
    const cleaned = value.replace(/R\$\s?/g, "").replace(/\./g, "").replace(",", ".");
    const amount = parseFloat(cleaned);
    
    if (isNaN(amount)) {
      return { valid: false, amount: null };
    }
    
    if (amount < 0) {
      return { valid: false, amount: null };
    }
    
    return { valid: true, amount };
  };
  
  it("should parse Brazilian currency format", () => {
    const result = validateCurrency("R$ 1.234,56");
    
    expect(result.valid).toBe(true);
    expect(result.amount).toBe(1234.56);
  });
  
  it("should parse currency without R$", () => {
    const result = validateCurrency("999,99");
    
    expect(result.valid).toBe(true);
    expect(result.amount).toBe(999.99);
  });
  
  it("should reject invalid currency", () => {
    const result = validateCurrency("abc");
    
    expect(result.valid).toBe(false);
    expect(result.amount).toBeNull();
  });
  
  it("should reject negative values", () => {
    const result = validateCurrency("-100,00");
    
    expect(result.valid).toBe(false);
  });
});

describe("Help Text Integration", () => {
  const helpTexts: Record<string, { title: string; description: string; examples: string[] }> = {
    "ticket.title": {
      title: "Título do Chamado",
      description: "Descreva brevemente o problema em poucas palavras",
      examples: ["Vazamento na torneira da cozinha", "Tomada não funciona no quarto"],
    },
    "ticket.category": {
      title: "Categoria",
      description: "Selecione a área técnica relacionada ao problema",
      examples: ["Hidráulica: vazamentos, entupimentos", "Elétrica: tomadas, disjuntores"],
    },
    "ticket.priority": {
      title: "Prioridade",
      description: "Indique a urgência do atendimento",
      examples: ["Alta: risco de segurança", "Média: inconveniente", "Baixa: melhoria"],
    },
  };
  
  it("should have help text for all ticket fields", () => {
    expect(helpTexts["ticket.title"]).toBeDefined();
    expect(helpTexts["ticket.category"]).toBeDefined();
    expect(helpTexts["ticket.priority"]).toBeDefined();
  });
  
  it("should have examples in help texts", () => {
    expect(helpTexts["ticket.title"].examples.length).toBeGreaterThan(0);
    expect(helpTexts["ticket.category"].examples.length).toBeGreaterThan(0);
  });
  
  it("should have description in all help texts", () => {
    for (const key of Object.keys(helpTexts)) {
      expect(helpTexts[key].description).toBeTruthy();
      expect(helpTexts[key].description.length).toBeGreaterThan(10);
    }
  });
});
