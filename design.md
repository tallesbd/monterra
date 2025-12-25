# ManualLuxo SaaS - Design Document

## 1. Visão Geral do Produto

O ManualLuxo é um aplicativo móvel premium para gestão de manuais dinâmicos, assistência técnica e dossiê jurídico em edifícios residenciais de altíssimo luxo. O design segue as Apple Human Interface Guidelines (HIG) para proporcionar uma experiência nativa e sofisticada.

## 2. Lista de Telas

### Telas Principais (Tab Bar)
| Tela | Descrição | Ícone |
|------|-----------|-------|
| **Home** | Dashboard principal com resumo do imóvel, alertas e ações rápidas | house.fill |
| **Manuais** | Biblioteca de manuais interativos do proprietário e condomínio | book.fill |
| **Assistência** | Sistema de tickets de assistência técnica | wrench.and.screwdriver.fill |
| **Dossiê** | Log imutável de atividades e relatórios jurídicos | doc.text.fill |
| **Perfil** | Configurações do usuário e informações do imóvel | person.fill |

### Telas Secundárias (Navegação Stack)
| Tela | Acesso via | Descrição |
|------|------------|-----------|
| **Detalhe do Manual** | Manuais | Visualização interativa do manual com busca |
| **Componente** | Manuais/Home | Detalhes de um componente específico (garantia, especificações) |
| **Novo Ticket** | Assistência | Formulário para abertura de chamado AT |
| **Detalhe do Ticket** | Assistência | Acompanhamento e histórico do ticket |
| **Detalhe do Log** | Dossiê | Visualização completa de um registro do dossiê |
| **Exportar Relatório** | Dossiê | Opções de exportação do dossiê jurídico |
| **Notificações** | Home | Lista de alertas e notificações |
| **Editar Perfil** | Perfil | Edição de dados do usuário |

## 3. Conteúdo e Funcionalidade por Tela

### Home (Dashboard)
**Conteúdo:**
- Header com saudação personalizada e nome do empreendimento
- Card de resumo do imóvel (unidade, torre, área)
- Seção de alertas urgentes (manutenções vencidas, tickets pendentes)
- Ações rápidas (Abrir Ticket, Ver Manual, Contato Síndico)
- Próximas manutenções preventivas (lista com datas)
- Indicadores de saúde do imóvel (garantias ativas, tickets resolvidos)

**Funcionalidade:**
- Pull-to-refresh para atualizar dados
- Tap em alertas navega para o item correspondente
- Ações rápidas com haptic feedback

### Manuais (Biblioteca)
**Conteúdo:**
- Barra de busca semântica no topo
- Filtros por categoria (Hidráulica, Elétrica, Acabamentos, etc.)
- Lista de manuais disponíveis (cards com thumbnail e título)
- Seção de favoritos/acessados recentemente
- Indicador de última atualização

**Funcionalidade:**
- Busca em tempo real com sugestões
- Filtros combinados
- Download para acesso offline
- Marcação de favoritos

### Detalhe do Manual
**Conteúdo:**
- Header com título e categoria
- Índice navegável (sumário interativo)
- Conteúdo do manual em formato HTML renderizado
- Imagens e diagramas expandíveis
- Links para componentes relacionados
- Informações de garantia inline

**Funcionalidade:**
- Busca dentro do manual
- Zoom em imagens
- Navegação por âncoras
- Compartilhamento de seções

### Assistência (Tickets)
**Conteúdo:**
- Botão flutuante "Novo Ticket"
- Tabs: Abertos | Em Andamento | Resolvidos
- Lista de tickets com status visual (cores)
- Card de ticket: título, data, status, prioridade
- Contador de tickets por status

**Funcionalidade:**
- Filtro por status e prioridade
- Ordenação por data/prioridade
- Pull-to-refresh
- Notificações de atualização

### Novo Ticket (Formulário)
**Conteúdo:**
- Seletor de categoria do problema
- Campo de título/assunto
- Campo de descrição detalhada
- Upload de fotos (câmera ou galeria)
- Seletor de cômodo/área afetada
- Seletor de urgência
- Checkbox de disponibilidade para vistoria

**Funcionalidade:**
- Captura de foto com geolocalização automática
- Múltiplas fotos (até 5)
- Validação de campos obrigatórios
- Salvamento de rascunho
- Confirmação antes de enviar

### Detalhe do Ticket
**Conteúdo:**
- Header com número e status do ticket
- Timeline de eventos (abertura, vistorias, execuções)
- Fotos anexadas (galeria)
- Mensagens/comentários
- Informações do técnico atribuído
- Botões de ação (aprovar resolução, adicionar comentário)

**Funcionalidade:**
- Adicionar fotos/comentários
- Aprovar ou rejeitar resolução
- Assinatura digital na conclusão
- Histórico completo de alterações

### Dossiê (Log Jurídico)
**Conteúdo:**
- Timeline cronológica de eventos
- Filtros por tipo (Manutenção, AT, Garantia, Documento)
- Cada entrada: data, tipo, descrição resumida, hash de verificação
- Indicador de integridade do log
- Botão de exportar relatório

**Funcionalidade:**
- Filtro por período e tipo
- Busca por palavras-chave
- Verificação de integridade (hash)
- Exportação em PDF com certificação

### Perfil
**Conteúdo:**
- Avatar e nome do usuário
- Informações do imóvel (unidade, torre, empreendimento)
- Seção de configurações (notificações, tema, idioma)
- Documentos do imóvel (contratos, plantas)
- Contatos importantes (síndico, administradora)
- Versão do app e suporte

**Funcionalidade:**
- Edição de dados pessoais
- Toggle de notificações
- Alternância de tema (claro/escuro)
- Download de documentos
- Logout

## 4. Fluxos de Usuário Principais

### Fluxo 1: Consultar Manual
1. Usuário abre o app → Home
2. Tap em "Ver Manual" ou navega para aba Manuais
3. Busca por "torneira" ou navega por categoria
4. Seleciona o manual de Hidráulica
5. Navega pelo índice até "Manutenção de Torneiras"
6. Visualiza instruções e vídeo tutorial
7. Marca seção como favorito para acesso rápido

### Fluxo 2: Abrir Ticket de Assistência Técnica
1. Usuário identifica problema → Abre app
2. Tap no botão flutuante "+" na aba Assistência
3. Seleciona categoria: "Hidráulica"
4. Preenche título: "Vazamento na torneira da cozinha"
5. Adiciona descrição detalhada
6. Tira foto do vazamento (geolocalização capturada)
7. Seleciona urgência: "Média"
8. Confirma disponibilidade para vistoria
9. Tap em "Enviar Ticket"
10. Recebe confirmação com número do protocolo

### Fluxo 3: Acompanhar e Aprovar Resolução de Ticket
1. Usuário recebe notificação push: "Ticket #123 resolvido"
2. Tap na notificação → Detalhe do Ticket
3. Visualiza fotos do serviço executado
4. Lê relatório do técnico
5. Tap em "Aprovar Resolução"
6. Assina digitalmente (biometria ou PIN)
7. Ticket fechado → Registro adicionado ao Dossiê

### Fluxo 4: Exportar Dossiê Jurídico
1. Usuário navega para aba Dossiê
2. Aplica filtro: período dos últimos 12 meses
3. Tap em "Exportar Relatório"
4. Seleciona formato: PDF com certificação
5. Confirma exportação
6. Relatório gerado com hash de verificação
7. Opção de compartilhar ou salvar

## 5. Paleta de Cores

O design utiliza uma paleta sofisticada que transmite luxo e confiança:

| Token | Light Mode | Dark Mode | Uso |
|-------|------------|-----------|-----|
| **primary** | #1E3A5F (Azul Marinho) | #4A90D9 (Azul Claro) | Ações principais, destaques |
| **background** | #FAFAFA (Off-White) | #0D1117 (Preto Suave) | Fundo das telas |
| **surface** | #FFFFFF | #161B22 | Cards e superfícies elevadas |
| **foreground** | #1A1A1A | #E6EDF3 | Texto principal |
| **muted** | #6B7280 | #8B949E | Texto secundário |
| **border** | #E5E7EB | #30363D | Bordas e divisores |
| **success** | #059669 | #34D399 | Status positivo |
| **warning** | #D97706 | #FBBF24 | Alertas |
| **error** | #DC2626 | #F87171 | Erros e urgências |
| **gold** | #B8860B | #DAA520 | Destaques premium |

## 6. Tipografia

- **Títulos:** SF Pro Display Bold (iOS) / Roboto Bold (Android)
- **Corpo:** SF Pro Text Regular (iOS) / Roboto Regular (Android)
- **Números/Dados:** SF Mono (iOS) / Roboto Mono (Android)

## 7. Componentes Reutilizáveis

| Componente | Descrição |
|------------|-----------|
| **StatusBadge** | Badge colorido para status de tickets |
| **ManualCard** | Card de preview de manual com thumbnail |
| **TicketCard** | Card resumido de ticket com status |
| **TimelineItem** | Item da timeline do dossiê |
| **ActionButton** | Botão de ação principal com haptic |
| **SearchBar** | Barra de busca com sugestões |
| **AlertCard** | Card de alerta com ícone e ação |
| **PhotoGallery** | Galeria de fotos com zoom |

## 8. Inovações do Produto

1. **Busca Semântica:** Busca inteligente que entende contexto ("como limpar mármore" encontra seção de manutenção de pisos)
2. **Geolocalização em Fotos:** Fotos de tickets incluem metadados de localização para prova jurídica
3. **Hash de Integridade:** Cada registro do dossiê possui hash criptográfico para garantir imutabilidade
4. **Assinatura Biométrica:** Aprovação de resoluções com Face ID/Touch ID
5. **Modo Offline:** Manuais disponíveis offline com sincronização automática
6. **Timeline Interativa:** Visualização cronológica de todo o histórico do imóvel
7. **Alertas Preventivos:** Notificações baseadas em cronograma de manutenção preventiva
