import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

// Tipos
export type ReportType = "pathology" | "asbuilt" | "maintenance" | "consolidated";

export interface ReportConfig {
  title: string;
  subtitle?: string;
  property: string;
  dateRange?: { start: string; end: string };
  generatedBy: string;
  generatedAt: string;
}

export interface PathologyReportData {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  severity: string;
  status: string;
  isWarranty: boolean;
  reportedAt: string;
  reportedBy: string;
  photos: Array<{ url: string; timestamp: string; hash: string }>;
  technicalAnalysis?: string;
  recommendedAction?: string;
  timeline: Array<{ title: string; description: string; timestamp: string; user: string }>;
}

export interface AsBuiltReportData {
  id: string;
  title: string;
  description: string;
  property: string;
  unit: string;
  location: string;
  category: string;
  status: string;
  createdAt: string;
  createdBy: string;
  photos: Array<{ url: string; timestamp: string; hash: string }>;
  materials?: string;
  notes?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface MaintenanceReportData {
  id: string;
  title: string;
  description: string;
  property: string;
  location: string;
  type: string;
  status: string;
  scheduledDate: string;
  completedDate?: string;
  assignedTo: string;
  duration: string;
  linkedPathology?: string;
  linkedAsBuilt?: string;
  notes?: string;
}

/**
 * Gera HTML para relatório de patologias
 */
function generatePathologyHTML(config: ReportConfig, data: PathologyReportData[]): string {
  const pathologyRows = data.map(p => `
    <tr>
      <td>${p.id}</td>
      <td>${p.title}</td>
      <td>${p.category}</td>
      <td><span class="badge badge-${p.severity}">${p.severity}</span></td>
      <td><span class="badge badge-${p.status}">${p.status}</span></td>
      <td>${p.isWarranty ? "Sim" : "Não"}</td>
      <td>${p.reportedAt}</td>
    </tr>
  `).join("");

  const detailSections = data.map(p => `
    <div class="detail-section">
      <h3>${p.id} - ${p.title}</h3>
      <div class="detail-grid">
        <div class="detail-item">
          <strong>Localização:</strong> ${p.location}
        </div>
        <div class="detail-item">
          <strong>Categoria:</strong> ${p.category}
        </div>
        <div class="detail-item">
          <strong>Gravidade:</strong> ${p.severity}
        </div>
        <div class="detail-item">
          <strong>Status:</strong> ${p.status}
        </div>
        <div class="detail-item">
          <strong>Garantia:</strong> ${p.isWarranty ? "Possível vício construtivo" : "Não aplicável"}
        </div>
        <div class="detail-item">
          <strong>Reportado por:</strong> ${p.reportedBy}
        </div>
      </div>
      <div class="description">
        <strong>Descrição:</strong>
        <p>${p.description}</p>
      </div>
      ${p.technicalAnalysis ? `
        <div class="analysis">
          <strong>Análise Técnica:</strong>
          <p>${p.technicalAnalysis}</p>
        </div>
      ` : ""}
      ${p.recommendedAction ? `
        <div class="action">
          <strong>Ação Recomendada:</strong>
          <p>${p.recommendedAction}</p>
        </div>
      ` : ""}
      <div class="photos">
        <strong>Fotos de Evidência (${p.photos.length}):</strong>
        <div class="photo-grid">
          ${p.photos.map(photo => `
            <div class="photo-item">
              <img src="${photo.url}" alt="Evidência" />
              <span class="photo-meta">${photo.timestamp} | Hash: ${photo.hash}</span>
            </div>
          `).join("")}
        </div>
      </div>
      <div class="timeline">
        <strong>Histórico:</strong>
        <ul>
          ${p.timeline.map(t => `
            <li><strong>${t.timestamp}</strong> - ${t.title}: ${t.description} (${t.user})</li>
          `).join("")}
        </ul>
      </div>
    </div>
  `).join("");

  return generateBaseHTML(config, "Relatório de Patologias", `
    <h2>Resumo</h2>
    <table class="summary-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Título</th>
          <th>Categoria</th>
          <th>Gravidade</th>
          <th>Status</th>
          <th>Garantia</th>
          <th>Data</th>
        </tr>
      </thead>
      <tbody>
        ${pathologyRows}
      </tbody>
    </table>
    
    <h2>Detalhamento</h2>
    ${detailSections}
  `);
}

/**
 * Gera HTML para relatório de As-Built
 */
function generateAsBuiltHTML(config: ReportConfig, data: AsBuiltReportData[]): string {
  const asbuiltRows = data.map(a => `
    <tr>
      <td>${a.id}</td>
      <td>${a.title}</td>
      <td>${a.category}</td>
      <td>${a.unit}</td>
      <td><span class="badge badge-${a.status}">${a.status}</span></td>
      <td>${a.createdAt}</td>
    </tr>
  `).join("");

  const detailSections = data.map(a => `
    <div class="detail-section">
      <h3>${a.id} - ${a.title}</h3>
      <div class="detail-grid">
        <div class="detail-item">
          <strong>Unidade:</strong> ${a.unit}
        </div>
        <div class="detail-item">
          <strong>Localização:</strong> ${a.location}
        </div>
        <div class="detail-item">
          <strong>Categoria:</strong> ${a.category}
        </div>
        <div class="detail-item">
          <strong>Status:</strong> ${a.status}
        </div>
        <div class="detail-item">
          <strong>Criado por:</strong> ${a.createdBy}
        </div>
        ${a.approvedBy ? `
          <div class="detail-item">
            <strong>Aprovado por:</strong> ${a.approvedBy} em ${a.approvedAt}
          </div>
        ` : ""}
      </div>
      <div class="description">
        <strong>Descrição:</strong>
        <p>${a.description}</p>
      </div>
      ${a.materials ? `
        <div class="materials">
          <strong>Materiais Utilizados:</strong>
          <p>${a.materials}</p>
        </div>
      ` : ""}
      ${a.notes ? `
        <div class="notes">
          <strong>Notas Técnicas:</strong>
          <p>${a.notes}</p>
        </div>
      ` : ""}
      <div class="photos">
        <strong>Documentação Fotográfica (${a.photos.length}):</strong>
        <div class="photo-grid">
          ${a.photos.map(photo => `
            <div class="photo-item">
              <img src="${photo.url}" alt="As-Built" />
              <span class="photo-meta">${photo.timestamp} | Hash: ${photo.hash}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `).join("");

  return generateBaseHTML(config, "Relatório de Registros As-Built", `
    <h2>Resumo</h2>
    <table class="summary-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Título</th>
          <th>Categoria</th>
          <th>Unidade</th>
          <th>Status</th>
          <th>Data</th>
        </tr>
      </thead>
      <tbody>
        ${asbuiltRows}
      </tbody>
    </table>
    
    <h2>Detalhamento</h2>
    ${detailSections}
  `);
}

/**
 * Gera HTML para relatório de manutenções
 */
function generateMaintenanceHTML(config: ReportConfig, data: MaintenanceReportData[]): string {
  const stats = {
    total: data.length,
    scheduled: data.filter(m => m.status === "scheduled").length,
    inProgress: data.filter(m => m.status === "in_progress").length,
    completed: data.filter(m => m.status === "completed").length,
    overdue: data.filter(m => m.status === "overdue").length,
    preventive: data.filter(m => m.type === "preventive").length,
    corrective: data.filter(m => m.type === "corrective").length,
    predictive: data.filter(m => m.type === "predictive").length,
  };

  const maintenanceRows = data.map(m => `
    <tr>
      <td>${m.id}</td>
      <td>${m.title}</td>
      <td><span class="badge badge-${m.type}">${m.type}</span></td>
      <td><span class="badge badge-${m.status}">${m.status}</span></td>
      <td>${m.scheduledDate}</td>
      <td>${m.completedDate || "-"}</td>
      <td>${m.assignedTo}</td>
    </tr>
  `).join("");

  return generateBaseHTML(config, "Relatório de Manutenções", `
    <h2>Estatísticas</h2>
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-value">${stats.total}</span>
        <span class="stat-label">Total</span>
      </div>
      <div class="stat-card stat-scheduled">
        <span class="stat-value">${stats.scheduled}</span>
        <span class="stat-label">Agendadas</span>
      </div>
      <div class="stat-card stat-progress">
        <span class="stat-value">${stats.inProgress}</span>
        <span class="stat-label">Em Andamento</span>
      </div>
      <div class="stat-card stat-completed">
        <span class="stat-value">${stats.completed}</span>
        <span class="stat-label">Concluídas</span>
      </div>
      <div class="stat-card stat-overdue">
        <span class="stat-value">${stats.overdue}</span>
        <span class="stat-label">Atrasadas</span>
      </div>
    </div>
    
    <h3>Por Tipo</h3>
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-value">${stats.preventive}</span>
        <span class="stat-label">Preventivas</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${stats.corrective}</span>
        <span class="stat-label">Corretivas</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${stats.predictive}</span>
        <span class="stat-label">Preditivas</span>
      </div>
    </div>
    
    <h2>Lista de Manutenções</h2>
    <table class="summary-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Título</th>
          <th>Tipo</th>
          <th>Status</th>
          <th>Agendada</th>
          <th>Concluída</th>
          <th>Responsável</th>
        </tr>
      </thead>
      <tbody>
        ${maintenanceRows}
      </tbody>
    </table>
  `);
}

/**
 * Gera HTML base para todos os relatórios
 */
function generateBaseHTML(config: ReportConfig, reportTitle: string, content: string): string {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${reportTitle} - ${config.property}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12px;
      line-height: 1.5;
      color: #1a1a2e;
      background: #fff;
      padding: 20px;
    }
    .header {
      text-align: center;
      padding-bottom: 20px;
      border-bottom: 2px solid #1a1a2e;
      margin-bottom: 20px;
    }
    .header h1 { font-size: 24px; color: #1a1a2e; margin-bottom: 5px; }
    .header .subtitle { font-size: 14px; color: #666; }
    .header .property { font-size: 16px; font-weight: 600; color: #c9a227; margin-top: 10px; }
    .header .meta { font-size: 11px; color: #888; margin-top: 10px; }
    
    h2 { font-size: 18px; color: #1a1a2e; margin: 20px 0 15px; padding-bottom: 5px; border-bottom: 1px solid #ddd; }
    h3 { font-size: 14px; color: #1a1a2e; margin: 15px 0 10px; }
    
    .summary-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
      font-size: 11px;
    }
    .summary-table th, .summary-table td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }
    .summary-table th {
      background: #1a1a2e;
      color: #fff;
      font-weight: 600;
    }
    .summary-table tr:nth-child(even) { background: #f9f9f9; }
    
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .badge-low, .badge-scheduled, .badge-preventive { background: #e3f2fd; color: #1565c0; }
    .badge-moderate, .badge-in_progress, .badge-corrective { background: #fff3e0; color: #ef6c00; }
    .badge-severe, .badge-overdue { background: #ffebee; color: #c62828; }
    .badge-critical { background: #c62828; color: #fff; }
    .badge-completed, .badge-approved, .badge-resolved { background: #e8f5e9; color: #2e7d32; }
    .badge-predictive { background: #f3e5f5; color: #7b1fa2; }
    .badge-draft, .badge-pending_review, .badge-under_analysis { background: #e0e0e0; color: #424242; }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
      margin-bottom: 20px;
    }
    .stat-card {
      background: #f5f5f5;
      padding: 15px;
      border-radius: 8px;
      text-align: center;
    }
    .stat-card .stat-value { display: block; font-size: 24px; font-weight: 700; color: #1a1a2e; }
    .stat-card .stat-label { display: block; font-size: 11px; color: #666; margin-top: 5px; }
    .stat-scheduled { background: #e3f2fd; }
    .stat-progress { background: #fff3e0; }
    .stat-completed { background: #e8f5e9; }
    .stat-overdue { background: #ffebee; }
    
    .detail-section {
      background: #f9f9f9;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 15px;
      page-break-inside: avoid;
    }
    .detail-section h3 { margin-top: 0; color: #1a1a2e; border-bottom: 1px solid #ddd; padding-bottom: 8px; }
    .detail-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin: 10px 0;
    }
    .detail-item { font-size: 11px; }
    .detail-item strong { color: #666; }
    
    .description, .analysis, .action, .materials, .notes {
      margin: 10px 0;
      padding: 10px;
      background: #fff;
      border-radius: 4px;
    }
    .description strong, .analysis strong, .action strong, .materials strong, .notes strong {
      display: block;
      margin-bottom: 5px;
      color: #1a1a2e;
    }
    
    .photos { margin-top: 15px; }
    .photo-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 10px;
    }
    .photo-item {
      text-align: center;
    }
    .photo-item img {
      width: 100%;
      height: 120px;
      object-fit: cover;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    .photo-meta {
      display: block;
      font-size: 9px;
      color: #888;
      margin-top: 5px;
    }
    
    .timeline { margin-top: 15px; }
    .timeline ul { list-style: none; padding-left: 15px; border-left: 2px solid #c9a227; }
    .timeline li { margin-bottom: 8px; font-size: 11px; }
    .timeline li strong { color: #1a1a2e; }
    
    .footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #ddd;
      text-align: center;
      font-size: 10px;
      color: #888;
    }
    .footer .hash { font-family: monospace; background: #f5f5f5; padding: 2px 6px; border-radius: 3px; }
    
    @media print {
      body { padding: 0; }
      .detail-section { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${reportTitle}</h1>
    ${config.subtitle ? `<div class="subtitle">${config.subtitle}</div>` : ""}
    <div class="property">${config.property}</div>
    <div class="meta">
      ${config.dateRange ? `Período: ${config.dateRange.start} a ${config.dateRange.end} | ` : ""}
      Gerado em: ${config.generatedAt} | Por: ${config.generatedBy}
    </div>
  </div>
  
  ${content}
  
  <div class="footer">
    <p>ManualLuxo SaaS - Sistema de Gestão de Edifícios de Luxo</p>
    <p>Este documento foi gerado automaticamente e possui validade jurídica quando acompanhado das assinaturas digitais correspondentes.</p>
  </div>
</body>
</html>
  `;
}

/**
 * Classe principal do gerador de relatórios
 */
export class ReportGenerator {
  private static instance: ReportGenerator;

  private constructor() {}

  static getInstance(): ReportGenerator {
    if (!ReportGenerator.instance) {
      ReportGenerator.instance = new ReportGenerator();
    }
    return ReportGenerator.instance;
  }

  /**
   * Gera relatório de patologias
   */
  async generatePathologyReport(
    config: ReportConfig,
    data: PathologyReportData[]
  ): Promise<string> {
    const html = generatePathologyHTML(config, data);
    return this.saveAndShare(html, `relatorio_patologias_${Date.now()}.html`);
  }

  /**
   * Gera relatório de As-Built
   */
  async generateAsBuiltReport(
    config: ReportConfig,
    data: AsBuiltReportData[]
  ): Promise<string> {
    const html = generateAsBuiltHTML(config, data);
    return this.saveAndShare(html, `relatorio_asbuilt_${Date.now()}.html`);
  }

  /**
   * Gera relatório de manutenções
   */
  async generateMaintenanceReport(
    config: ReportConfig,
    data: MaintenanceReportData[]
  ): Promise<string> {
    const html = generateMaintenanceHTML(config, data);
    return this.saveAndShare(html, `relatorio_manutencoes_${Date.now()}.html`);
  }

  /**
   * Salva o HTML e compartilha
   */
  private async saveAndShare(html: string, fileName: string): Promise<string> {
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    
    await FileSystem.writeAsStringAsync(fileUri, html, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    return fileUri;
  }

  /**
   * Compartilha um relatório gerado
   */
  async shareReport(fileUri: string): Promise<void> {
    if (Platform.OS === "web") {
      // Na web, abrir em nova aba
      window.open(fileUri, "_blank");
      return;
    }

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(fileUri, {
        mimeType: "text/html",
        dialogTitle: "Compartilhar Relatório",
      });
    }
  }
}

// Exportar instância singleton
export const reportGenerator = ReportGenerator.getInstance();
