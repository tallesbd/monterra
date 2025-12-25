import { IconSymbolName } from "@/components/ui/icon-symbol";

export interface ManualCategory {
  id: string;
  name: string;
  icon: IconSymbolName;
  color: string;
}

export interface ManualComponent {
  id: string;
  name: string;
  location: string;
  brand?: string;
  model?: string;
  warrantyEnd?: string;
  maintenanceInterval?: string;
  specifications?: Record<string, string>;
  instructions?: string[];
  tips?: string[];
}

export interface ManualSection {
  id: string;
  title: string;
  content: string;
  components?: ManualComponent[];
  subsections?: ManualSection[];
  instructions?: string[];
  tips?: string[];
}

export interface Manual {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: IconSymbolName;
  pages: number;
  lastUpdate: string;
  version: string;
  sections: ManualSection[];
}

// Categorias de manuais
export const MANUAL_CATEGORIES: ManualCategory[] = [
  { id: "all", name: "Todos", icon: "line.3.horizontal", color: "primary" },
  { id: "hydraulic", name: "Hidráulica", icon: "drop.fill", color: "accent" },
  { id: "electrical", name: "Elétrica", icon: "bolt.fill", color: "warning" },
  { id: "finishes", name: "Acabamentos", icon: "paintbrush.fill", color: "success" },
  { id: "hvac", name: "Climatização", icon: "thermometer", color: "error" },
  { id: "security", name: "Segurança", icon: "shield.fill", color: "gold" },
  { id: "equipment", name: "Equipamentos", icon: "gear", color: "muted" },
];

// Dados completos dos manuais
export const MANUALS: Manual[] = [
  {
    id: "manual-hydraulic",
    title: "Manual de Hidráulica",
    description: "Instalações hidráulicas, torneiras, registros e manutenção preventiva",
    category: "hydraulic",
    icon: "drop.fill",
    pages: 45,
    lastUpdate: "10 Dez 2025",
    version: "2.1.0",
    sections: [
      {
        id: "intro",
        title: "Introdução",
        content: "Este manual contém todas as informações necessárias para a correta utilização e manutenção do sistema hidráulico do seu imóvel. Seguir as orientações aqui descritas garantirá o bom funcionamento e a longevidade das instalações.",
      },
      {
        id: "cold-water",
        title: "Água Fria",
        content: "O sistema de água fria do seu apartamento é alimentado por um reservatório superior com capacidade de 1.000 litros. A pressão é mantida por gravidade, garantindo fornecimento constante.",
        subsections: [
          {
            id: "registers",
            title: "Registros de Gaveta",
            content: "Os registros de gaveta controlam o fluxo de água para cada ambiente. Em caso de manutenção, feche o registro correspondente antes de iniciar qualquer reparo.",
            components: [
              {
                id: "reg-kitchen",
                name: "Registro Cozinha",
                location: "Shaft hidráulico - Cozinha",
                brand: "Deca",
                model: "1509C",
                warrantyEnd: "10 Dez 2030",
                maintenanceInterval: "Anual",
                specifications: {
                  "Diâmetro": "3/4\"",
                  "Material": "Latão cromado",
                  "Pressão máxima": "10 bar",
                },
                instructions: [
                  "Gire no sentido horário para fechar",
                  "Gire no sentido anti-horário para abrir",
                  "Não force além do limite de abertura/fechamento",
                ],
              },
              {
                id: "reg-bathroom",
                name: "Registro Banheiro Suite",
                location: "Shaft hidráulico - Banheiro Suite",
                brand: "Deca",
                model: "1509C",
                warrantyEnd: "10 Dez 2030",
                maintenanceInterval: "Anual",
              },
            ],
          },
          {
            id: "faucets",
            title: "Torneiras e Misturadores",
            content: "As torneiras e misturadores instalados são de alta qualidade e possuem garantia estendida. Evite aplicar força excessiva ao manuseá-los.",
            components: [
              {
                id: "faucet-kitchen",
                name: "Torneira de Cozinha",
                location: "Bancada da cozinha",
                brand: "Deca",
                model: "Aspen 1167.C",
                warrantyEnd: "10 Dez 2028",
                maintenanceInterval: "Semestral",
                specifications: {
                  "Acabamento": "Cromado",
                  "Tipo": "Mesa, bica alta móvel",
                  "Vazão": "6 L/min",
                },
                instructions: [
                  "Limpe com pano macio e detergente neutro",
                  "Não use produtos abrasivos ou esponjas de aço",
                  "Verifique periodicamente se há vazamentos na base",
                ],
                tips: [
                  "Para remover manchas de calcário, use vinagre branco diluído",
                  "Seque após o uso para evitar manchas de água",
                ],
              },
            ],
          },
        ],
      },
      {
        id: "hot-water",
        title: "Água Quente",
        content: "O sistema de água quente é alimentado por aquecedores a gás individuais. Cada unidade possui seu próprio aquecedor, garantindo independência e eficiência energética.",
        subsections: [
          {
            id: "heater",
            title: "Aquecedor de Passagem",
            content: "O aquecedor de passagem a gás fornece água quente instantânea para todo o apartamento.",
            components: [
              {
                id: "heater-main",
                name: "Aquecedor de Passagem",
                location: "Área de serviço",
                brand: "Rinnai",
                model: "REU-2402 FEH",
                warrantyEnd: "10 Dez 2027",
                maintenanceInterval: "Anual",
                specifications: {
                  "Capacidade": "24 litros/min",
                  "Tipo de gás": "GN (Gás Natural)",
                  "Potência": "42.000 kcal/h",
                  "Ignição": "Eletrônica",
                },
                instructions: [
                  "Mantenha a área de instalação ventilada",
                  "Não obstrua as entradas e saídas de ar",
                  "Em caso de cheiro de gás, feche o registro e ventile o ambiente",
                  "Agende manutenção preventiva anualmente",
                ],
                tips: [
                  "Ajuste a temperatura para 38-40°C para banho confortável",
                  "Temperaturas muito altas aumentam o consumo de gás",
                ],
              },
            ],
          },
        ],
      },
      {
        id: "drainage",
        title: "Esgoto e Drenagem",
        content: "O sistema de esgoto é composto por tubulações de PVC que conduzem os efluentes até a rede coletora do condomínio.",
        subsections: [
          {
            id: "siphons",
            title: "Sifões e Ralos",
            content: "Os sifões impedem o retorno de odores do esgoto. Mantenha-os sempre com água para garantir a vedação.",
            instructions: [
              "Limpe os ralos semanalmente para evitar entupimentos",
              "Não descarte gordura ou resíduos sólidos nos ralos",
              "Use protetores de ralo para evitar queda de objetos",
            ],
          },
        ],
      },
      {
        id: "maintenance",
        title: "Manutenção Preventiva",
        content: "A manutenção preventiva é essencial para garantir o bom funcionamento do sistema hidráulico e evitar problemas futuros.",
        subsections: [
          {
            id: "schedule",
            title: "Cronograma de Manutenção",
            content: "Siga o cronograma abaixo para manter seu sistema hidráulico em perfeitas condições:",
            instructions: [
              "MENSAL: Verificar vazamentos visíveis em torneiras e conexões",
              "TRIMESTRAL: Limpar aeradores das torneiras",
              "SEMESTRAL: Verificar funcionamento dos registros",
              "ANUAL: Manutenção do aquecedor de passagem",
              "ANUAL: Limpeza da caixa d'água (responsabilidade do condomínio)",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "manual-electrical",
    title: "Manual de Elétrica",
    description: "Sistema elétrico, quadros, tomadas e iluminação",
    category: "electrical",
    icon: "bolt.fill",
    pages: 38,
    lastUpdate: "08 Dez 2025",
    version: "2.0.1",
    sections: [
      {
        id: "intro",
        title: "Introdução",
        content: "O sistema elétrico do seu imóvel foi projetado seguindo as normas NBR 5410 e NBR 5419, garantindo segurança e eficiência. Este manual orienta sobre o uso correto e a manutenção das instalações elétricas.",
      },
      {
        id: "panel",
        title: "Quadro de Distribuição",
        content: "O quadro de distribuição é o coração do sistema elétrico, onde estão localizados os disjuntores que protegem cada circuito.",
        components: [
          {
            id: "panel-main",
            name: "Quadro de Distribuição Principal",
            location: "Hall de entrada",
            brand: "Schneider Electric",
            model: "Easy9 36 posições",
            warrantyEnd: "08 Dez 2030",
            specifications: {
              "Capacidade": "36 posições",
              "Disjuntor geral": "63A",
              "Proteção": "DR 30mA",
            },
            instructions: [
              "Em caso de desarme, identifique o circuito afetado",
              "Desligue os equipamentos do circuito antes de religar",
              "Se o disjuntor continuar desarmando, chame um eletricista",
            ],
          },
        ],
      },
      {
        id: "circuits",
        title: "Circuitos",
        content: "O apartamento possui circuitos independentes para iluminação, tomadas de uso geral e tomadas de uso específico (ar-condicionado, chuveiro, etc.).",
        subsections: [
          {
            id: "lighting",
            title: "Iluminação",
            content: "Circuitos de iluminação protegidos por disjuntores de 10A.",
          },
          {
            id: "outlets",
            title: "Tomadas de Uso Geral",
            content: "Tomadas de 10A e 20A distribuídas pelos ambientes.",
          },
          {
            id: "ac",
            title: "Ar-Condicionado",
            content: "Circuitos exclusivos de 20A para cada ponto de ar-condicionado.",
          },
        ],
      },
    ],
  },
  {
    id: "manual-finishes",
    title: "Manual de Acabamentos",
    description: "Pisos, revestimentos, pintura e conservação de superfícies",
    category: "finishes",
    icon: "paintbrush.fill",
    pages: 52,
    lastUpdate: "05 Dez 2025",
    version: "1.8.0",
    sections: [
      {
        id: "intro",
        title: "Introdução",
        content: "Os acabamentos do seu imóvel foram selecionados com critérios de qualidade, durabilidade e estética. Este manual orienta sobre os cuidados necessários para manter a beleza e a integridade dos materiais.",
      },
      {
        id: "floors",
        title: "Pisos",
        content: "O imóvel possui diferentes tipos de piso conforme o ambiente.",
        subsections: [
          {
            id: "porcelain",
            title: "Porcelanato",
            content: "Porcelanato polido de alta resistência nas áreas sociais.",
            components: [
              {
                id: "floor-living",
                name: "Porcelanato Sala de Estar",
                location: "Sala de estar e jantar",
                brand: "Portobello",
                model: "Bianco Carrara 90x90",
                warrantyEnd: "05 Dez 2030",
                specifications: {
                  "Dimensões": "90x90 cm",
                  "Acabamento": "Polido",
                  "Resistência": "PEI 4",
                },
                instructions: [
                  "Limpe com pano úmido e detergente neutro",
                  "Evite produtos ácidos ou abrasivos",
                  "Use capachos nas entradas para evitar riscos",
                ],
              },
            ],
          },
          {
            id: "wood",
            title: "Piso de Madeira",
            content: "Piso de madeira maciça nos quartos.",
            instructions: [
              "Mantenha a umidade relativa entre 40% e 60%",
              "Use feltros nos pés dos móveis",
              "Limpe com pano levemente úmido",
              "Aplique cera específica a cada 6 meses",
            ],
          },
        ],
      },
      {
        id: "walls",
        title: "Paredes e Pintura",
        content: "As paredes foram pintadas com tinta acrílica premium de alta lavabilidade.",
        instructions: [
          "Para limpeza, use pano úmido com detergente neutro",
          "Evite esfregar com força para não danificar a pintura",
          "Retoques devem ser feitos com a mesma tinta e cor",
        ],
        tips: [
          "Guarde uma amostra da tinta para futuros retoques",
          "Cores: consulte o memorial descritivo para códigos",
        ],
      },
    ],
  },
  {
    id: "manual-hvac",
    title: "Manual de Climatização",
    description: "Ar-condicionado, ventilação e controle de temperatura",
    category: "hvac",
    icon: "thermometer",
    pages: 28,
    lastUpdate: "01 Dez 2025",
    version: "1.5.0",
    sections: [
      {
        id: "intro",
        title: "Introdução",
        content: "O sistema de climatização do seu imóvel foi projetado para proporcionar conforto térmico em todos os ambientes. Este manual orienta sobre a operação e manutenção dos equipamentos.",
      },
      {
        id: "split",
        title: "Ar-Condicionado Split",
        content: "O imóvel possui pontos preparados para instalação de ar-condicionado split em todos os quartos e na sala.",
        components: [
          {
            id: "ac-master",
            name: "Ponto de AC - Suíte Master",
            location: "Suíte Master",
            specifications: {
              "Capacidade recomendada": "18.000 BTUs",
              "Voltagem": "220V",
              "Circuito": "Exclusivo 20A",
            },
            instructions: [
              "Contrate instalador credenciado",
              "Respeite a capacidade máxima indicada",
              "Mantenha a manutenção preventiva em dia",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "manual-security",
    title: "Manual de Segurança",
    description: "Sistemas de alarme, câmeras, fechaduras e controle de acesso",
    category: "security",
    icon: "shield.fill",
    pages: 35,
    lastUpdate: "28 Nov 2025",
    version: "1.3.0",
    sections: [
      {
        id: "intro",
        title: "Introdução",
        content: "O sistema de segurança do seu imóvel integra tecnologias modernas para garantir a proteção da sua família e patrimônio.",
      },
      {
        id: "locks",
        title: "Fechaduras",
        content: "A porta de entrada possui fechadura de alta segurança com cilindro anti-arrombamento.",
        components: [
          {
            id: "lock-main",
            name: "Fechadura Principal",
            location: "Porta de entrada",
            brand: "Yale",
            model: "YDM 4109",
            warrantyEnd: "28 Nov 2028",
            specifications: {
              "Tipo": "Digital biométrica",
              "Alimentação": "4 pilhas AA",
              "Capacidade": "100 digitais",
            },
            instructions: [
              "Troque as pilhas quando o sinal sonoro indicar",
              "Cadastre digitais de backup",
              "Mantenha o código master em local seguro",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "manual-condominium",
    title: "Manual do Condomínio",
    description: "Áreas comuns, regimento interno e procedimentos gerais",
    category: "all",
    icon: "building.2.fill",
    pages: 62,
    lastUpdate: "25 Nov 2025",
    version: "3.0.0",
    sections: [
      {
        id: "intro",
        title: "Introdução",
        content: "Bem-vindo ao Edifício Grand Palais. Este manual contém informações importantes sobre as áreas comuns, regras de convivência e procedimentos do condomínio.",
      },
      {
        id: "common-areas",
        title: "Áreas Comuns",
        content: "O condomínio oferece diversas áreas de lazer e convivência para os moradores.",
        subsections: [
          {
            id: "pool",
            title: "Piscina",
            content: "Piscina adulto e infantil com deck molhado.",
            instructions: [
              "Horário de funcionamento: 7h às 22h",
              "Uso obrigatório de touca",
              "Proibido uso de bronzeadores na água",
            ],
          },
          {
            id: "gym",
            title: "Academia",
            content: "Academia completa com equipamentos de musculação e cardio.",
            instructions: [
              "Horário de funcionamento: 6h às 23h",
              "Uso obrigatório de toalha e tênis",
              "Limite de 1 hora em horários de pico",
            ],
          },
          {
            id: "party-room",
            title: "Salão de Festas",
            content: "Salão de festas com capacidade para 80 pessoas.",
            instructions: [
              "Reserva com antecedência mínima de 7 dias",
              "Horário limite: 00h (dias úteis) / 02h (fins de semana)",
              "Taxa de reserva: consulte a administração",
            ],
          },
        ],
      },
      {
        id: "rules",
        title: "Regras de Convivência",
        content: "Para garantir a harmonia entre os moradores, algumas regras devem ser observadas.",
        instructions: [
          "Horário de silêncio: 22h às 8h",
          "Mudanças: segunda a sábado, 8h às 17h",
          "Animais de estimação: permitidos com coleira nas áreas comuns",
          "Lixo: depositar nos horários de coleta",
        ],
      },
    ],
  },
];

// Função para busca semântica nos manuais
export function searchManuals(query: string): Manual[] {
  const normalizedQuery = query.toLowerCase().trim();
  
  if (!normalizedQuery) return MANUALS;
  
  return MANUALS.filter(manual => {
    const titleMatch = manual.title.toLowerCase().includes(normalizedQuery);
    const descMatch = manual.description.toLowerCase().includes(normalizedQuery);
    
    // Busca nas seções
    const sectionMatch = manual.sections.some(section => {
      const sectionTitleMatch = section.title.toLowerCase().includes(normalizedQuery);
      const sectionContentMatch = section.content.toLowerCase().includes(normalizedQuery);
      
      // Busca nas subseções
      const subsectionMatch = section.subsections?.some(sub => {
        return sub.title.toLowerCase().includes(normalizedQuery) ||
               sub.content.toLowerCase().includes(normalizedQuery);
      });
      
      return sectionTitleMatch || sectionContentMatch || subsectionMatch;
    });
    
    return titleMatch || descMatch || sectionMatch;
  });
}

// Função para buscar componentes por termo
export function searchComponents(query: string): ManualComponent[] {
  const normalizedQuery = query.toLowerCase().trim();
  const results: ManualComponent[] = [];
  
  if (!normalizedQuery) return results;
  
  MANUALS.forEach(manual => {
    manual.sections.forEach(section => {
      section.components?.forEach(component => {
        if (
          component.name.toLowerCase().includes(normalizedQuery) ||
          component.location.toLowerCase().includes(normalizedQuery) ||
          component.brand?.toLowerCase().includes(normalizedQuery)
        ) {
          results.push(component);
        }
      });
      
      section.subsections?.forEach(subsection => {
        subsection.components?.forEach(component => {
          if (
            component.name.toLowerCase().includes(normalizedQuery) ||
            component.location.toLowerCase().includes(normalizedQuery) ||
            component.brand?.toLowerCase().includes(normalizedQuery)
          ) {
            results.push(component);
          }
        });
      });
    });
  });
  
  return results;
}
