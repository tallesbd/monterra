import { describe, it, expect } from "vitest";
import { parseCSV, validateRow, validateCSV, separateResults, generateErrorCSV } from "../parser";

describe("CSV Parser", () => {
  describe("parseCSV", () => {
    it("deve parsear CSV válido", () => {
      const csv = `title,description,status,priority,category,property_unit
Vazamento,Torneira pingando,OPEN,HIGH,Hidráulica,1504
Ar-condicionado,Não liga,IN_PROGRESS,MEDIUM,Climatização,1505`;

      const result = parseCSV(csv);

      expect(result).toHaveLength(2);
      expect(result[0].title).toBe("Vazamento");
      expect(result[0].status).toBe("OPEN");
      expect(result[1].title).toBe("Ar-condicionado");
    });

    it("deve retornar array vazio para CSV vazio", () => {
      const result = parseCSV("");
      expect(result).toHaveLength(0);
    });
  });

  describe("validateRow", () => {
    it("deve validar linha válida", () => {
      const row = {
        title: "Vazamento no banheiro",
        description: "Torneira pingando",
        status: "OPEN",
        priority: "HIGH",
        category: "Hidráulica",
        property_unit: "1504",
        technician_email: "joao@at.com",
        created_at: "2024-12-27T10:00:00Z",
      };

      const result = validateRow(row, 2);

      expect(result.valid).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.title).toBe("Vazamento no banheiro");
    });

    it("deve rejeitar linha com título muito curto", () => {
      const row = {
        title: "Vaz",
        status: "OPEN",
        priority: "HIGH",
        category: "Hidráulica",
        property_unit: "1504",
      };

      const result = validateRow(row, 2);

      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
    });

    it("deve rejeitar linha com status inválido", () => {
      const row = {
        title: "Vazamento no banheiro",
        status: "PENDENTE",
        priority: "HIGH",
        category: "Hidráulica",
        property_unit: "1504",
      };

      const result = validateRow(row, 2);

      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
    });

    it("deve rejeitar linha com prioridade inválida", () => {
      const row = {
        title: "Vazamento no banheiro",
        status: "OPEN",
        priority: "SUPER_URGENTE",
        category: "Hidráulica",
        property_unit: "1504",
      };

      const result = validateRow(row, 2);

      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
    });

    it("deve rejeitar linha com email inválido", () => {
      const row = {
        title: "Vazamento no banheiro",
        status: "OPEN",
        priority: "HIGH",
        category: "Hidráulica",
        property_unit: "1504",
        technician_email: "email_invalido",
      };

      const result = validateRow(row, 2);

      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
    });

    it("deve normalizar status em português", () => {
      const row = {
        title: "Vazamento no banheiro",
        status: "ABERTO",
        priority: "ALTA",
        category: "Hidráulica",
        property_unit: "1504",
      };

      const result = validateRow(row, 2);

      expect(result.valid).toBe(true);
      expect(result.data?.status).toBe("OPEN");
      expect(result.data?.priority).toBe("HIGH");
    });
  });

  describe("validateCSV", () => {
    it("deve validar CSV completo", () => {
      const csv = `title,description,status,priority,category,property_unit
Vazamento no banheiro,Torneira pingando,OPEN,HIGH,Hidráulica,1504
Ar-condicionado com defeito,Não liga,IN_PROGRESS,MEDIUM,Climatização,1505
Título,Descrição,INVALIDO,LOW,Pintura,1506`;

      const results = validateCSV(csv);

      expect(results).toHaveLength(3);
      expect(results[0].valid).toBe(true);
      expect(results[1].valid).toBe(true);
      expect(results[2].valid).toBe(false); // Status inválido
    });
  });

  describe("separateResults", () => {
    it("deve separar resultados válidos e inválidos", () => {
      const results = [
        { line: 2, valid: true, data: { title: "Test 1" } },
        { line: 3, valid: false, errors: [{ field: "title", message: "Muito curto" }] },
        { line: 4, valid: true, data: { title: "Test 2" } },
      ];

      const { valid, invalid } = separateResults(results as any);

      expect(valid).toHaveLength(2);
      expect(invalid).toHaveLength(1);
      expect(invalid[0].line).toBe(3);
    });
  });

  describe("generateErrorCSV", () => {
    it("deve gerar CSV de erros", () => {
      const invalid = [
        {
          line: 2,
          errors: [
            { field: "title", message: "Título muito curto" },
            { field: "status", message: "Status inválido" },
          ],
        },
        {
          line: 5,
          errors: [{ field: "email", message: "Email inválido" }],
        },
      ];

      const csv = generateErrorCSV(invalid);

      expect(csv).toContain("Linha,Campo,Erro");
      expect(csv).toContain('2,"title","Título muito curto"');
      expect(csv).toContain('2,"status","Status inválido"');
      expect(csv).toContain('5,"email","Email inválido"');
    });
  });
});
