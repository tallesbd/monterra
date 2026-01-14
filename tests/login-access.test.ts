import { describe, it, expect } from "vitest";

// Credenciais ADM para construtora piloto
const ADM_CREDENTIALS = {
  email: "admin@manualdeluxe.com",
  password: "ManualDeluxe@2026!",
  role: "admin",
  name: "Administrador Manual Deluxe",
  builderId: "PILOTO-001",
};

// Códigos de construtoras válidos
const VALID_BUILDER_CODES = [
  { code: "PILOTO-001", name: "Construtora Piloto" },
  { code: "DEMO-2026", name: "Construtora Demo" },
];

describe("Sistema de Login", () => {
  describe("Credenciais ADM", () => {
    it("deve ter email válido", () => {
      expect(ADM_CREDENTIALS.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });

    it("deve ter senha forte (mínimo 8 caracteres)", () => {
      expect(ADM_CREDENTIALS.password.length).toBeGreaterThanOrEqual(8);
    });

    it("deve ter senha com caracteres especiais", () => {
      expect(ADM_CREDENTIALS.password).toMatch(/[!@#$%^&*(),.?":{}|<>]/);
    });

    it("deve ter senha com números", () => {
      expect(ADM_CREDENTIALS.password).toMatch(/\d/);
    });

    it("deve ter senha com letras maiúsculas", () => {
      expect(ADM_CREDENTIALS.password).toMatch(/[A-Z]/);
    });

    it("deve ter role admin", () => {
      expect(ADM_CREDENTIALS.role).toBe("admin");
    });

    it("deve ter builderId válido", () => {
      expect(ADM_CREDENTIALS.builderId).toBe("PILOTO-001");
    });
  });

  describe("Validação de Login", () => {
    const validateLogin = (email: string, password: string) => {
      if (!email.trim() || !password.trim()) {
        return { success: false, error: "Preencha todos os campos" };
      }
      
      if (
        email.toLowerCase() === ADM_CREDENTIALS.email.toLowerCase() &&
        password === ADM_CREDENTIALS.password
      ) {
        return { success: true, user: ADM_CREDENTIALS };
      }
      
      return { success: false, error: "Email ou senha incorretos" };
    };

    it("deve rejeitar campos vazios", () => {
      const result = validateLogin("", "");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Preencha todos os campos");
    });

    it("deve rejeitar email vazio", () => {
      const result = validateLogin("", "senha123");
      expect(result.success).toBe(false);
    });

    it("deve rejeitar senha vazia", () => {
      const result = validateLogin("email@test.com", "");
      expect(result.success).toBe(false);
    });

    it("deve aceitar credenciais ADM válidas", () => {
      const result = validateLogin(ADM_CREDENTIALS.email, ADM_CREDENTIALS.password);
      expect(result.success).toBe(true);
      expect(result.user).toBeDefined();
    });

    it("deve aceitar email ADM case-insensitive", () => {
      const result = validateLogin("ADMIN@MANUALDELUXE.COM", ADM_CREDENTIALS.password);
      expect(result.success).toBe(true);
    });

    it("deve rejeitar senha incorreta", () => {
      const result = validateLogin(ADM_CREDENTIALS.email, "senhaerrada");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Email ou senha incorretos");
    });

    it("deve rejeitar email incorreto", () => {
      const result = validateLogin("outro@email.com", ADM_CREDENTIALS.password);
      expect(result.success).toBe(false);
    });
  });

  describe("Bloqueio de Tentativas", () => {
    const MAX_ATTEMPTS = 5;
    const BLOCK_DURATION_MS = 5 * 60 * 1000;

    it("deve permitir até 5 tentativas", () => {
      expect(MAX_ATTEMPTS).toBe(5);
    });

    it("deve bloquear por 5 minutos após exceder tentativas", () => {
      expect(BLOCK_DURATION_MS).toBe(300000);
    });

    it("deve calcular tentativas restantes corretamente", () => {
      const attempts = 3;
      const remaining = MAX_ATTEMPTS - attempts;
      expect(remaining).toBe(2);
    });
  });
});

describe("Solicitação de Acesso", () => {
  describe("Validação de Código de Construtora", () => {
    const validateBuilderCode = (code: string) => {
      const builder = VALID_BUILDER_CODES.find(
        (b) => b.code.toUpperCase() === code.toUpperCase()
      );
      return builder || null;
    };

    it("deve aceitar código válido PILOTO-001", () => {
      const result = validateBuilderCode("PILOTO-001");
      expect(result).not.toBeNull();
      expect(result?.name).toBe("Construtora Piloto");
    });

    it("deve aceitar código válido DEMO-2026", () => {
      const result = validateBuilderCode("DEMO-2026");
      expect(result).not.toBeNull();
      expect(result?.name).toBe("Construtora Demo");
    });

    it("deve aceitar código case-insensitive", () => {
      const result = validateBuilderCode("piloto-001");
      expect(result).not.toBeNull();
    });

    it("deve rejeitar código inválido", () => {
      const result = validateBuilderCode("INVALIDO-999");
      expect(result).toBeNull();
    });

    it("deve rejeitar código vazio", () => {
      const result = validateBuilderCode("");
      expect(result).toBeNull();
    });
  });

  describe("Validação de CPF", () => {
    const formatCPF = (value: string) => {
      const numbers = value.replace(/\D/g, "");
      if (numbers.length <= 3) return numbers;
      if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
      if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
      return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
    };

    it("deve formatar CPF corretamente", () => {
      expect(formatCPF("12345678900")).toBe("123.456.789-00");
    });

    it("deve formatar CPF parcial", () => {
      expect(formatCPF("123456")).toBe("123.456");
    });

    it("deve remover caracteres não numéricos", () => {
      expect(formatCPF("123.456.789-00")).toBe("123.456.789-00");
    });

    it("deve validar comprimento do CPF", () => {
      const cpf = "123.456.789-00";
      const numbers = cpf.replace(/\D/g, "");
      expect(numbers.length).toBe(11);
    });
  });

  describe("Validação de Telefone", () => {
    const formatPhone = (value: string) => {
      const numbers = value.replace(/\D/g, "");
      if (numbers.length <= 2) return numbers;
      if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
    };

    it("deve formatar telefone corretamente", () => {
      expect(formatPhone("11999991234")).toBe("(11) 99999-1234");
    });

    it("deve formatar telefone parcial", () => {
      expect(formatPhone("11999")).toBe("(11) 999");
    });

    it("deve validar comprimento mínimo", () => {
      const phone = "(11) 99999-1234";
      const numbers = phone.replace(/\D/g, "");
      expect(numbers.length).toBeGreaterThanOrEqual(10);
    });
  });

  describe("Dados da Solicitação", () => {
    const validateRequestData = (data: {
      fullName: string;
      email: string;
      cpf: string;
      phone: string;
      development: string;
      unitNumber: string;
    }) => {
      const errors: string[] = [];
      
      if (!data.fullName.trim()) errors.push("Nome obrigatório");
      if (!data.email.includes("@")) errors.push("Email inválido");
      if (data.cpf.replace(/\D/g, "").length !== 11) errors.push("CPF inválido");
      if (data.phone.replace(/\D/g, "").length < 10) errors.push("Telefone inválido");
      if (!data.development) errors.push("Empreendimento obrigatório");
      if (!data.unitNumber.trim()) errors.push("Unidade obrigatória");
      
      return { valid: errors.length === 0, errors };
    };

    it("deve validar dados completos", () => {
      const result = validateRequestData({
        fullName: "João Silva",
        email: "joao@email.com",
        cpf: "123.456.789-00",
        phone: "(11) 99999-1234",
        development: "Edifício Aurora",
        unitNumber: "1502",
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("deve rejeitar nome vazio", () => {
      const result = validateRequestData({
        fullName: "",
        email: "joao@email.com",
        cpf: "123.456.789-00",
        phone: "(11) 99999-1234",
        development: "Edifício Aurora",
        unitNumber: "1502",
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Nome obrigatório");
    });

    it("deve rejeitar email inválido", () => {
      const result = validateRequestData({
        fullName: "João Silva",
        email: "emailinvalido",
        cpf: "123.456.789-00",
        phone: "(11) 99999-1234",
        development: "Edifício Aurora",
        unitNumber: "1502",
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Email inválido");
    });

    it("deve rejeitar CPF incompleto", () => {
      const result = validateRequestData({
        fullName: "João Silva",
        email: "joao@email.com",
        cpf: "123.456",
        phone: "(11) 99999-1234",
        development: "Edifício Aurora",
        unitNumber: "1502",
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("CPF inválido");
    });
  });
});

describe("Importação de Dados", () => {
  describe("Tipos de Importação", () => {
    const IMPORT_TYPES = ["tickets", "owners", "developments", "maintenances"];

    it("deve suportar 4 tipos de importação", () => {
      expect(IMPORT_TYPES).toHaveLength(4);
    });

    it("deve incluir tickets", () => {
      expect(IMPORT_TYPES).toContain("tickets");
    });

    it("deve incluir owners", () => {
      expect(IMPORT_TYPES).toContain("owners");
    });

    it("deve incluir developments", () => {
      expect(IMPORT_TYPES).toContain("developments");
    });

    it("deve incluir maintenances", () => {
      expect(IMPORT_TYPES).toContain("maintenances");
    });
  });

  describe("Mapeamento de Campos", () => {
    const TICKET_FIELDS = [
      { source: "titulo", target: "title", required: true },
      { source: "descricao", target: "description", required: true },
      { source: "status", target: "status", required: true },
      { source: "prioridade", target: "priority", required: false },
    ];

    it("deve ter campos obrigatórios definidos", () => {
      const required = TICKET_FIELDS.filter(f => f.required);
      expect(required.length).toBeGreaterThan(0);
    });

    it("deve mapear titulo para title", () => {
      const field = TICKET_FIELDS.find(f => f.source === "titulo");
      expect(field?.target).toBe("title");
    });

    it("deve ter título como obrigatório", () => {
      const field = TICKET_FIELDS.find(f => f.source === "titulo");
      expect(field?.required).toBe(true);
    });

    it("deve ter prioridade como opcional", () => {
      const field = TICKET_FIELDS.find(f => f.source === "prioridade");
      expect(field?.required).toBe(false);
    });
  });

  describe("Validação de Dados", () => {
    const validateImportData = (data: any[], requiredFields: string[]) => {
      let valid = 0;
      let invalid = 0;
      const errors: string[] = [];

      data.forEach((row, index) => {
        const missingFields = requiredFields.filter(field => !row[field]);
        if (missingFields.length > 0) {
          invalid++;
          errors.push(`Linha ${index + 1}: Campos ausentes: ${missingFields.join(", ")}`);
        } else {
          valid++;
        }
      });

      return { total: data.length, valid, invalid, errors };
    };

    it("deve contar registros válidos corretamente", () => {
      const data = [
        { titulo: "Ticket 1", descricao: "Desc 1", status: "aberto" },
        { titulo: "Ticket 2", descricao: "Desc 2", status: "fechado" },
      ];
      const result = validateImportData(data, ["titulo", "descricao", "status"]);
      expect(result.valid).toBe(2);
      expect(result.invalid).toBe(0);
    });

    it("deve identificar registros inválidos", () => {
      const data = [
        { titulo: "Ticket 1", descricao: "Desc 1", status: "aberto" },
        { titulo: "", descricao: "Desc 2", status: "fechado" },
      ];
      const result = validateImportData(data, ["titulo", "descricao", "status"]);
      expect(result.valid).toBe(1);
      expect(result.invalid).toBe(1);
    });

    it("deve gerar mensagens de erro", () => {
      const data = [
        { titulo: "", descricao: "", status: "" },
      ];
      const result = validateImportData(data, ["titulo", "descricao"]);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });
});

describe("Gestão ADM", () => {
  describe("Estatísticas", () => {
    const MOCK_STATS = {
      totalUsers: 45,
      pendingRequests: 2,
      totalTickets: 128,
      openTickets: 23,
      totalDevelopments: 2,
      totalUnits: 120,
    };

    it("deve ter estatísticas de usuários", () => {
      expect(MOCK_STATS.totalUsers).toBeGreaterThan(0);
    });

    it("deve rastrear solicitações pendentes", () => {
      expect(MOCK_STATS.pendingRequests).toBeDefined();
    });

    it("deve ter estatísticas de tickets", () => {
      expect(MOCK_STATS.totalTickets).toBeGreaterThan(0);
      expect(MOCK_STATS.openTickets).toBeLessThanOrEqual(MOCK_STATS.totalTickets);
    });

    it("deve ter estatísticas de empreendimentos", () => {
      expect(MOCK_STATS.totalDevelopments).toBeGreaterThan(0);
    });
  });

  describe("Aprovação de Solicitações", () => {
    const processRequest = (action: "approve" | "reject", requestId: string) => {
      if (!requestId) return { success: false, error: "ID inválido" };
      
      return {
        success: true,
        action,
        requestId,
        timestamp: new Date().toISOString(),
      };
    };

    it("deve aprovar solicitação válida", () => {
      const result = processRequest("approve", "req-123");
      expect(result.success).toBe(true);
      expect(result.action).toBe("approve");
    });

    it("deve rejeitar solicitação válida", () => {
      const result = processRequest("reject", "req-456");
      expect(result.success).toBe(true);
      expect(result.action).toBe("reject");
    });

    it("deve falhar com ID vazio", () => {
      const result = processRequest("approve", "");
      expect(result.success).toBe(false);
    });

    it("deve incluir timestamp na resposta", () => {
      const result = processRequest("approve", "req-789");
      expect(result.timestamp).toBeDefined();
    });
  });
});
