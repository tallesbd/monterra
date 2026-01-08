/**
 * Textos de ajuda contextual para todos os formulários do Manual Deluxe
 * Cada campo possui título, descrição e exemplos práticos
 */

export const HELP_TEXTS = {
  // ============================================
  // TICKETS / CHAMADOS
  // ============================================
  ticket: {
    title: {
      title: "Título do Chamado",
      description: "Descreva de forma breve e clara o problema ou solicitação. O título deve permitir identificar rapidamente do que se trata.",
      examples: [
        "Vazamento no banheiro da suíte",
        "Porta do armário não fecha corretamente",
        "Infiltração na parede da sala",
        "Tomada sem energia no quarto 2",
      ],
    },
    description: {
      title: "Descrição Detalhada",
      description: "Explique o problema com mais detalhes. Inclua quando começou, onde exatamente está localizado e qualquer informação relevante.",
      examples: [
        "O vazamento começou há 3 dias, está gotejando constantemente debaixo da pia",
        "A porta range ao abrir e não encaixa corretamente na fechadura",
        "Mancha de umidade apareceu após as últimas chuvas, próximo à janela",
      ],
    },
    category: {
      title: "Categoria",
      description: "Selecione a categoria que melhor descreve o tipo de problema. Isso ajuda a direcionar para o técnico especializado.",
      examples: [
        "Hidráulica: vazamentos, entupimentos, torneiras",
        "Elétrica: tomadas, interruptores, disjuntores",
        "Civil: rachaduras, infiltrações, revestimentos",
        "Esquadrias: portas, janelas, fechaduras",
      ],
    },
    priority: {
      title: "Prioridade",
      description: "Indique a urgência do atendimento baseado no impacto do problema.",
      examples: [
        "Urgente: vazamento ativo, falta de energia geral",
        "Alta: problema que impede uso normal do ambiente",
        "Média: defeito que causa desconforto mas não impede uso",
        "Baixa: ajustes estéticos ou melhorias",
      ],
    },
    location: {
      title: "Localização",
      description: "Informe onde exatamente está o problema dentro do imóvel.",
      examples: [
        "Banheiro da suíte master",
        "Cozinha, próximo à geladeira",
        "Sala de estar, parede norte",
        "Área de serviço, tanque",
      ],
    },
  },

  // ============================================
  // IMÓVEIS / UNIDADES
  // ============================================
  property: {
    name: {
      title: "Nome do Imóvel",
      description: "Identificação única do imóvel. Pode ser o número do apartamento, casa ou lote.",
      examples: [
        "Apartamento 101 - Bloco A",
        "Casa 15 - Condomínio Verde",
        "Sala Comercial 302",
        "Lote 45 - Quadra B",
      ],
    },
    address: {
      title: "Endereço Completo",
      description: "Endereço completo do imóvel incluindo rua, número, bairro e cidade.",
      examples: [
        "Rua das Flores, 123 - Centro - São Paulo/SP",
        "Av. Brasil, 456, Apto 101 - Jardins - Rio de Janeiro/RJ",
      ],
    },
    type: {
      title: "Tipo de Imóvel",
      description: "Classificação do tipo de imóvel para organização e relatórios.",
      examples: [
        "Apartamento residencial",
        "Casa térrea",
        "Sobrado",
        "Sala comercial",
        "Galpão industrial",
      ],
    },
    area: {
      title: "Área (m²)",
      description: "Área total construída do imóvel em metros quadrados.",
      examples: [
        "65 m² (apartamento 2 quartos)",
        "120 m² (casa 3 quartos)",
        "250 m² (sobrado)",
      ],
    },
    deliveryDate: {
      title: "Data de Entrega",
      description: "Data em que as chaves foram entregues ao proprietário. Importante para cálculo de garantias.",
      examples: [
        "15/03/2024",
        "01/06/2023",
      ],
    },
  },

  // ============================================
  // PATOLOGIAS
  // ============================================
  pathology: {
    title: {
      title: "Título da Patologia",
      description: "Nome técnico ou descritivo da patologia identificada na vistoria.",
      examples: [
        "Fissura horizontal em alvenaria",
        "Desplacamento de revestimento cerâmico",
        "Eflorescência em fachada",
        "Corrosão de armadura exposta",
      ],
    },
    description: {
      title: "Descrição Técnica",
      description: "Descrição detalhada da patologia, incluindo características visuais, dimensões e possíveis causas.",
      examples: [
        "Fissura com abertura de 2mm, extensão de 1,5m, padrão horizontal indicando recalque",
        "Desplacamento em área de 0,5m², substrato com som cavo ao percutir",
      ],
    },
    severity: {
      title: "Gravidade",
      description: "Classificação do nível de gravidade da patologia para priorização de reparo.",
      examples: [
        "Crítica: risco estrutural ou de segurança",
        "Alta: compromete funcionalidade",
        "Média: estética comprometida",
        "Baixa: defeito menor",
      ],
    },
    cause: {
      title: "Causa Provável",
      description: "Análise técnica da causa raiz da patologia identificada.",
      examples: [
        "Movimentação térmica da estrutura",
        "Falha na impermeabilização",
        "Erro de execução no assentamento",
        "Recalque diferencial de fundação",
      ],
    },
  },

  // ============================================
  // MANUTENÇÕES
  // ============================================
  maintenance: {
    title: {
      title: "Título da Manutenção",
      description: "Nome da manutenção preventiva ou corretiva a ser realizada.",
      examples: [
        "Limpeza de calhas e rufos",
        "Verificação de rejuntes em áreas molhadas",
        "Inspeção de instalações elétricas",
        "Lubrificação de esquadrias",
      ],
    },
    description: {
      title: "Procedimento",
      description: "Descrição detalhada do procedimento de manutenção a ser executado.",
      examples: [
        "Remover folhas e detritos das calhas, verificar inclinação e escoamento",
        "Inspecionar rejuntes, refazer onde houver falhas ou descolamento",
      ],
    },
    frequency: {
      title: "Frequência",
      description: "Periodicidade recomendada para execução da manutenção.",
      examples: [
        "Mensal: verificações visuais",
        "Trimestral: limpezas e ajustes",
        "Semestral: inspeções detalhadas",
        "Anual: manutenções completas",
      ],
    },
    responsible: {
      title: "Responsável",
      description: "Quem deve executar a manutenção: proprietário, síndico ou empresa especializada.",
      examples: [
        "Proprietário: limpezas simples",
        "Síndico: áreas comuns",
        "Empresa especializada: sistemas complexos",
      ],
    },
  },

  // ============================================
  // IMPORTAÇÃO DE DADOS
  // ============================================
  import: {
    file: {
      title: "Arquivo de Importação",
      description: "Selecione o arquivo CSV ou Excel com os dados a serem importados. O arquivo deve seguir o template fornecido.",
      examples: [
        "Use o template disponível para download",
        "Formatos aceitos: .csv, .xlsx",
        "Máximo de 1000 registros por importação",
      ],
    },
    mapping: {
      title: "Mapeamento de Colunas",
      description: "Associe as colunas do seu arquivo aos campos do sistema.",
      examples: [
        "Coluna 'Titulo' → Campo 'Título'",
        "Coluna 'Desc' → Campo 'Descrição'",
      ],
    },
  },

  // ============================================
  // USUÁRIOS
  // ============================================
  user: {
    name: {
      title: "Nome Completo",
      description: "Nome completo do usuário para identificação no sistema.",
      examples: [
        "João da Silva Santos",
        "Maria Aparecida Oliveira",
      ],
    },
    email: {
      title: "Email",
      description: "Email válido para login e recebimento de notificações.",
      examples: [
        "joao.silva@empresa.com.br",
        "maria@construtora.com",
      ],
    },
    role: {
      title: "Perfil de Acesso",
      description: "Define as permissões do usuário no sistema.",
      examples: [
        "Proprietário: acessa apenas seu imóvel",
        "Técnico AT: gerencia tickets e vistorias",
        "Síndico: visão consolidada do condomínio",
        "Construtora: acesso total aos empreendimentos",
      ],
    },
    phone: {
      title: "Telefone",
      description: "Número de telefone para contato e notificações SMS.",
      examples: [
        "(11) 99999-9999",
        "(21) 98888-8888",
      ],
    },
  },

  // ============================================
  // ASSINATURAS / PLANOS
  // ============================================
  subscription: {
    plan: {
      title: "Plano",
      description: "Escolha o plano que melhor atende às necessidades da sua empresa.",
      examples: [
        "Starter: até 50 unidades, ideal para pequenas construtoras",
        "Professional: até 200 unidades, recursos avançados",
        "Enterprise: ilimitado, suporte prioritário",
      ],
    },
    billing: {
      title: "Ciclo de Cobrança",
      description: "Escolha entre pagamento mensal ou anual. O plano anual oferece desconto.",
      examples: [
        "Mensal: flexibilidade, cancele quando quiser",
        "Anual: economia de 17%, compromisso de 12 meses",
      ],
    },
  },
};

export type HelpTextKey = keyof typeof HELP_TEXTS;
export type HelpTextFieldKey<T extends HelpTextKey> = keyof typeof HELP_TEXTS[T];
