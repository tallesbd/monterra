# ManualLuxo SaaS - TODO

## Configuração e Estrutura
- [x] Configurar tema de cores premium (azul marinho/dourado)
- [x] Configurar estrutura de navegação com 5 tabs
- [x] Adicionar mapeamento de ícones para tabs
- [x] Gerar logo do aplicativo

## Tela Home (Dashboard)
- [x] Header com saudação e nome do empreendimento
- [x] Card de resumo do imóvel
- [x] Seção de alertas urgentes
- [x] Ações rápidas (Abrir Ticket, Ver Manual)
- [x] Lista de próximas manutenções
- [x] Indicadores de saúde do imóvel
- [x] Botão de notificações com badge

## Tela Manuais
- [x] Barra de busca semântica
- [x] Filtros por categoria
- [x] Lista de manuais em cards
- [x] Seção de favoritos/recentes
- [x] Tela de detalhe do manual
- [x] Visualização de componentes
- [x] Especificações técnicas
- [x] Informações de garantia
- [x] Instruções e dicas

## Tela Assistência Técnica
- [x] Lista de tickets com tabs (Abertos/Em Andamento/Resolvidos)
- [x] Cards de ticket com status visual
- [x] Botão flutuante para novo ticket
- [x] Formulário de novo ticket
- [x] Upload de fotos com geolocalização
- [x] Tela de detalhe do ticket
- [x] Timeline de eventos do ticket
- [x] Sistema de aprovação de resolução
- [x] Avaliação do serviço com estrelas

## Tela Dossiê Jurídico
- [x] Timeline cronológica de eventos
- [x] Filtros por tipo e período
- [x] Indicador de integridade (hash)
- [x] Detalhe do registro
- [x] Verificação de integridade
- [x] Trilha de auditoria
- [x] Documentos relacionados
- [x] Exportação de relatório PDF
- [x] Compartilhamento

## Tela Perfil
- [x] Informações do usuário
- [x] Dados do imóvel
- [x] Configurações (notificações, tema)
- [x] Contatos importantes
- [x] Documentos do imóvel

## Tela Notificações
- [x] Lista de notificações
- [x] Status lido/não lido
- [x] Marcar todas como lidas
- [x] Navegação para conteúdo relacionado

## Funcionalidades Inovadoras
- [x] Busca semântica nos manuais
- [x] Hash de integridade nos registros
- [x] Armazenamento local com AsyncStorage
- [x] Modo offline para manuais
- [x] Alertas de manutenção preventiva

## Refinamentos
- [x] Haptic feedback em ações
- [x] Pull-to-refresh
- [x] Estados de loading
- [x] Tratamento de erros

## Componentes UI
- [x] StatusBadge component
- [x] Card component
- [x] ActionButton component
- [x] Icon symbol mappings

## Testes
- [x] Testes unitários para sistema de manuais
- [x] Testes unitários para sistema de tickets
- [x] Testes unitários para sistema de dossiê
- [x] Testes de configuração de tema
- [x] Testes de validação de dados

---

## Módulo Assistência Técnica (Interface Dedicada)

### Seleção de Perfil
- [x] Tela de seleção de perfil (Proprietário / Técnico AT)
- [x] Navegação diferenciada por perfil
- [x] Persistência do perfil selecionado

### Dashboard Técnico AT
- [x] Visão geral de tickets atribuídos
- [x] Métricas de atendimento
- [x] Filtros por status, prioridade e empreendimento
- [x] Acesso rápido a registros pendentes

### Sistema de Coleta de Fotos
- [x] Captura de fotos com câmera do dispositivo
- [x] Geolocalização automática (GPS)
- [x] Timestamp automático
- [x] Galeria de fotos por ticket/registro
- [x] Anotações nas fotos
- [x] Categorização de fotos (antes/durante/depois)

### Registros As-Built
- [x] Formulário de registro As-Built
- [x] Upload de documentos técnicos
- [x] Vinculação com componentes do manual
- [x] Histórico de alterações
- [x] Assinatura digital do técnico
- [x] Exportação de relatório As-Built

### Patologias e Vícios Construtivos
- [x] Cadastro de patologias identificadas
- [x] Classificação por gravidade (leve/moderada/grave/crítica)
- [x] Vinculação com garantia
- [x] Fotos de evidência obrigatórias (mínimo 2)
- [x] Laudo técnico simplificado
- [x] Timeline de evolução da patologia
- [x] Recomendações de reparo

### Gestão de Manutenção
- [x] Lista de manutenções (preventiva/corretiva/preditiva)
- [x] Filtros por status
- [x] Registro de intervenções
- [x] Histórico completo por componente
- [x] Alertas de vencimento (atrasadas)
- [x] Vinculação com patologias e As-Built

### Sistema de Provas
- [x] Cadeia de custódia de evidências
- [x] Hash de integridade para fotos
- [x] Metadados completos (timestamp + GPS)
- [x] Relatório de provas para dossiê jurídico
- [x] Verificação de integridade

### Testes do Módulo AT
- [x] Testes do serviço de evidências fotográficas
- [x] Testes do sistema de patologias
- [x] Testes do sistema As-Built
- [x] Testes do sistema de manutenção
- [x] Testes do sistema de perfil de usuário

---

## Próximas Funcionalidades (Backlog)

- [x] Integração com autenticação OAuth real
- [x] Sincronização de dados com backend (banco de dados)
- [x] Upload de fotos para servidor S3
- [x] Notificações push em tempo real
- [x] Relatórios gerenciais em PDF
- [x] Dashboard de analytics
- [x] Integração com sistemas de construtoras (Módulo Construtora v7)
- [x] Calendário de manutenções com lembretes
- [x] Checklist de inspeção configurável
- [ ] Exportação certificada de provas
- [x] Modo offline com sincronização
- [ ] Integração com BIM/IFC
- [ ] Reconhecimento de imagem com IA
- [x] Assinatura digital certificada (ICP-Brasil)
- [x] Integração com WhatsApp Business
- [x] Dashboard para síndicos/administradores
- [x] Versão web otimizada com PWA


---

## Sprint Atual - Novas Funcionalidades (CONCLUÍDO)

### Upload de Fotos para Servidor
- [x] Configurar integração com S3/Storage do backend
- [x] Criar serviço de upload de fotos
- [x] Implementar progress bar de upload
- [x] Sincronização de fotos entre dispositivos
- [x] Backup automático de evidências
- [x] Rotas tRPC para upload único e em lote
- [x] Geração de hash de integridade no servidor
- [x] Retry automático para uploads falhados

### Calendário de Manutenções
- [x] Criar tela de calendário mensal
- [x] Visualização de manutenções por dia
- [x] Navegação entre meses
- [x] Indicadores visuais por tipo de manutenção
- [x] Detalhes da manutenção ao tocar no dia
- [x] Estatísticas do mês (agendadas, em andamento, concluídas, atrasadas)
- [x] Botão "Hoje" para navegação rápida
- [x] Legenda de cores por status
- [x] Link no dashboard do técnico

### Relatórios Gerenciais em PDF
- [x] Relatório consolidado de patologias
- [x] Relatório de registros As-Built
- [x] Relatório de manutenções
- [x] Relatório Consolidado
- [x] Geração de HTML otimizado para impressão
- [x] Compartilhamento via expo-sharing
- [x] Inclusão de fotos com hash de integridade
- [x] Estilos profissionais com badges de status
- [x] Tela de seleção de relatórios
- [x] Histórico de relatórios recentes
- [x] Link no dashboard do técnico

### Testes das Novas Funcionalidades
- [x] Testes de geração de hash
- [x] Testes de extração de nome de arquivo
- [x] Testes de categorias de foto
- [x] Testes de cálculo de dias no mês
- [x] Testes de estatísticas de manutenção
- [x] Testes de estrutura de relatórios
- [x] Testes de integração upload-relatório


---

## Sprint v4.0 - Funcionalidades Avançadas (CONCLUÍDO)

### Notificações Push
- [x] Configurar expo-notifications
- [x] Registrar token de push no servidor
- [x] Criar serviço de notificações local
- [x] Notificações de vencimento de manutenção
- [x] Notificações de novos tickets
- [x] Notificações de atualizações de patologias
- [x] Tela de configurações de notificações
- [x] Preferências por categoria
- [x] Horário de silêncio configurável

### Checklist de Inspeção Configurável
- [x] Criar modelo de dados para checklists
- [x] Tela de templates de checklist
- [x] Templates padrão por categoria (Hidráulica, Elétrica, Estrutural, etc.)
- [x] Itens configuráveis por categoria (checkbox, texto, número, foto, rating)
- [x] Tela de início de execução com dados da vistoria
- [x] Tela de execução de checklist com todos os tipos de itens
- [x] Captura de fotos por item
- [x] Validação de itens obrigatórios
- [x] Barra de progresso em tempo real
- [x] Tela de assinatura digital com canvas
- [x] Finalização com assinatura e observações
- [x] Histórico de checklists executados
- [x] Estatísticas de execuções

### Autenticação OAuth Real
- [x] Integrar com Manus OAuth
- [x] Tela de login com OAuth
- [x] Contexto de autenticação global (AuthProvider)
- [x] Exibição de informações do usuário autenticado
- [x] Botão de logout funcional
- [x] Suporte a login como convidado
- [x] Atualização da tela de seleção de perfil
- [x] Integração com o layout raiz

### Testes da v4
- [x] Testes de categorias de notificação
- [x] Testes de agendamento de notificações
- [x] Testes de preferências de notificação
- [x] Testes de validação de templates de checklist
- [x] Testes de execução de checklist
- [x] Testes de categorias de checklist
- [x] Testes de validação de assinatura
- [x] Testes de autenticação e sessão
- [x] Testes de integração entre módulos



---

## Sprint v5.0 - Sincronização, Offline e Analytics (CONCLUÍDO)

### Sincronização com Banco de Dados PostgreSQL
- [x] Criar schemas Drizzle para todas as entidades
- [x] Implementar rotas tRPC para CRUD de tickets
- [x] Implementar rotas tRPC para CRUD de patologias
- [x] Implementar rotas tRPC para CRUD de registros As-Built
- [x] Implementar rotas tRPC para CRUD de manutenções
- [x] Implementar rotas tRPC para CRUD de checklists
- [x] Implementar rotas tRPC para dossiê jurídico
- [x] Rotas de analytics agregadas
- [x] Sincronização bidirecional de dados
- [x] Resolução de conflitos (última escrita vence)
- [x] Indicador de status de sincronização na UI

### Modo Offline com Cache Local
- [x] Criar serviço de cache com AsyncStorage (OfflineSyncService)
- [x] Detectar status de conexão (NetInfo)
- [x] Fila de operações pendentes offline
- [x] Sincronização automática ao reconectar
- [x] Indicador visual de modo offline (OfflineIndicator)
- [x] Banner de status offline (OfflineBanner)
- [x] Hook useOfflineStatus
- [x] Cache de manuais para acesso offline
- [x] Persistência de fotos localmente antes do upload
- [x] Operações offline-first (create, update, delete)
- [x] Retry automático com contador de tentativas

### Dashboard de Analytics
- [x] Tela de dashboard com métricas gerais
- [x] Seletor de período (7d, 30d, 90d, 1 ano)
- [x] Cards de resumo (Tickets, Manutenções, Patologias, Taxa Checklist)
- [x] KPIs destacados (Dias médios resolução, % concluídas, atrasadas)
- [x] Gráfico de pizza - Tickets por status
- [x] Gráfico de barras - Tickets por mês
- [x] Barras horizontais - Manutenções por tipo
- [x] Grid de severidade - Patologias
- [x] Anel de progresso - Taxa de checklists
- [x] Link no dashboard do técnico

### Testes da v5
- [x] Testes de schemas do banco de dados
- [x] Testes de fila de sincronização
- [x] Testes de operações CRUD
- [x] Testes de status de conexão
- [x] Testes de cache management
- [x] Testes de cálculo de métricas
- [x] Testes de analytics (períodos, estatísticas, agregações)
- [x] Testes de integração offline-online


---

## Sprint v6.0 - Assinatura Digital, WhatsApp e Dashboard Síndico (CONCLUÍDO)

### Assinatura Digital Certificada (ICP-Brasil)
- [x] Criar modelo de dados para certificados digitais
- [x] Implementar validação de certificados A1/A3
- [x] Tela de upload e gerenciamento de certificados
- [x] Assinatura de documentos do dossiê
- [x] Verificação de assinatura com carimbo de tempo
- [x] Relatório de autenticidade com QR Code
- [x] Integração com autoridades certificadoras
- [x] Histórico de assinaturas por documento

### Integração WhatsApp Business
- [x] Configurar WhatsApp Business API
- [x] Criar serviço de envio de mensagens
- [x] Templates de mensagens para notificações
- [x] Notificações de novos tickets
- [x] Notificações de atualizações de status
- [x] Notificações de vencimento de manutenção
- [x] Configurações de preferências por usuário
- [x] Histórico de mensagens enviadas

### Dashboard para Síndicos/Administradores
- [x] Tela de seleção de perfil (adicionar Síndico)
- [x] Dashboard consolidado de todos os imóveis
- [x] Métricas agregadas por empreendimento
- [x] Visão geral de tickets por prédio
- [x] Estatísticas de manutenções
- [x] Relatório de patologias críticas
- [x] Gestão de técnicos e atribuições
- [x] Exportação de relatórios consolidados

### Otimização Web/Browser
- [x] Configurar PWA (Progressive Web App)
- [x] Service Worker para cache offline
- [x] Manifest.json para instalação
- [x] Responsividade para desktop e tablet
- [x] Navegação adaptativa (sidebar em desktop)
- [x] Componentes responsivos (ResponsiveContainer, ResponsiveGrid)
- [x] Hook useResponsive para breakpoints
- [x] Ícones PWA (192x192, 512x512)

### Testes da v6
- [x] Testes de assinatura digital
- [x] Testes de integração WhatsApp
- [x] Testes do dashboard síndico
- [x] Testes de responsividade web
- [x] Testes de PWA e Service Worker


---

## Sprint v7.0 - Módulo Integração Construtora (CONCLUÍDO)

### Perfil e Dashboard da Construtora
- [x] Novo perfil de usuário: Construtora
- [x] Dashboard com visão de todos os empreendimentos
- [x] Métricas de progresso por obra
- [x] Status de documentação por unidade
- [x] Alertas de pendências de registro

### Sistema de Etapas de Obra
- [x] Cadastro de empreendimentos
- [x] Definição de etapas padrão (Fundação, Estrutura, Alvenaria, etc.)
- [x] Registro de processos executivos por etapa
- [x] Upload de fotos por processo
- [x] Checklist de conformidade por etapa
- [x] Timeline de execução da obra
- [x] Responsável técnico por etapa
- [x] Aprovação de etapas concluídas

### Registro de Itens em Garantia
- [x] Cadastro de itens instalados com garantia
- [x] Upload de fotos da instalação
- [x] Vinculação com etapa de obra
- [x] Data de instalação e início da garantia
- [x] Fotos de antes/durante/depois da instalação
- [x] Localização do item na unidade
- [x] QR Code para rastreabilidade

### Banco de Dados de Notas Fiscais
- [x] Upload de notas fiscais (PDF/imagem)
- [x] Cadastro de itens com quantidade e valor
- [x] Vinculação NF com produto instalado
- [x] Data de compra e número da NF
- [x] Dados do fornecedor/fabricante (CNPJ)
- [x] Período de garantia do fabricante
- [x] Alertas de vencimento de garantia
- [x] Histórico de NFs por empreendimento
- [x] Filtros por fornecedor, período e valor

### Composição Automática do Manual
- [x] Geração automática de seções do manual (10 seções)
- [x] Inclusão de fotos dos processos executivos
- [x] Especificações técnicas dos materiais
- [x] Informações de garantia consolidadas
- [x] Contatos de fornecedores
- [x] Instruções de manutenção baseadas nos materiais
- [x] Opções de geração (fotos, NFs, QR codes)
- [x] Cálculo de completude dos dados
- [x] Estimativa de páginas
- [x] Progresso de geração em tempo real

### Rastreabilidade e Confiabilidade
- [x] Hash de integridade para todos os registros
- [x] Timestamp certificado (carimbo de tempo)
- [x] Trilha de auditoria completa
- [x] Assinatura digital do responsável técnico
- [x] Certificado de conformidade por etapa
- [x] Relatório de entrega do imóvel

### Testes do Módulo Construtora
- [x] Testes de registro de etapas
- [x] Testes de upload de fotos e garantias
- [x] Testes de notas fiscais
- [x] Testes de geração de manual
- [x] Testes de rastreabilidade e integração


---

## Correções de Preview

- [x] Verificar e corrigir problemas de visualização no preview
- [x] Garantir que todas as telas estão renderizando corretamente
- [x] Corrigir ícones da tab bar do módulo Construtora (NFs e Manual)


---

## Documentação e Apresentação

- [x] Criar script de apresentação do ManualLuxo PWA
- [x] Focar nos benefícios para Construtoras
- [x] Focar nos benefícios para Proprietários


## Site Institucional ManualLuxo

- [x] Criar novo projeto web para site institucional
- [x] Landing page com hero section e benefícios
- [x] Seção de funcionalidades para construtoras
- [x] Seção de funcionalidades para proprietários
- [x] Casos de uso reais com resultados
- [x] Página de planos e preços
- [x] Formulário de contato e demonstração
- [x] Design premium e responsivo
- [x] Servidor HTTP para hospedar o site
- [x] URL pública para acesso

## Apresentação de Vendas em Slides

- [x] Preparar conteúdo dos slides baseado no site (slides_content.md)
- [x] Coletar imagens para ilustrações dos slides
- [x] Criar slides de exemplo com design premium (cover + problem)
- [ ] Gerar apresentação completa (recomenda-se usar PowerPoint/Google Slides)

Nota: O site institucional completo (https://8082-...) e o script de apresentação (presentation_script.md) estão prontos para uso em demonstrações comerciais.


---

## Verificação e Correção de Funcionalidades

- [ ] Verificar sistema de autenticação OAuth
- [ ] Corrigir fluxo de login e cadastro
- [ ] Garantir navegação funcional para módulo Proprietário
- [ ] Garantir navegação funcional para módulo Técnico AT
- [ ] Garantir navegação funcional para módulo Síndico
- [ ] Garantir navegação funcional para módulo Construtora
- [ ] Testar todos os links e botões de navegação
- [ ] Validar persistência de sessão entre módulos
- [ ] Corrigir erros de autenticação no console


---

## Verificação e Correção de Funcionalidades (CONCLUÍDO)

- [x] Criar tela inicial simplificada para acesso direto aos módulos
- [x] Testar sistema de autenticação e login
- [x] Verificar navegação entre módulos
- [x] Testar módulo Proprietário (Dashboard, Métricas, Alertas, Ações, Tab Bar)
- [x] Testar módulo Técnico AT (Dashboard, Tickets, Vistorias, Analytics, Tab Bar)
- [x] Testar módulo Síndico (Dashboard Consolidado, Empreendimentos, KPIs, Tab Bar)
- [x] Testar módulo Construtora (Dashboard, Obras, Etapas, Garantias, NFs, Tab Bar)
- [x] Validar todos os links e botões
- [x] Garantir que todas as funcionalidades estão operacionais


---

## Correções para Publicação no Google Play Console

- [x] Criar política de privacidade completa (obrigatória para permissão de câmera)
- [x] Hospedar política de privacidade em URL pública (https://8082-.../privacy-policy.html)
- [x] Incrementar versionCode no app.config.ts (1 → 2)
- [x] Incrementar buildNumber no iOS (1 → 2)
- [x] Incrementar version (1.0.0 → 1.0.1)
- [x] Adicionar link da política de privacidade no app.config.ts (extra.privacyPolicyUrl)


---

## Sprint v11.0 - Link de Política de Privacidade e Domínio Personalizado

### Link de Política de Privacidade no App
- [x] Adicionar link de política de privacidade nas configurações do perfil de Proprietário
- [x] Adicionar link de política de privacidade nas configurações do perfil de Técnico AT
- [x] Adicionar link de política de privacidade nas configurações do perfil de Síndico
- [x] Adicionar link de política de privacidade nas configurações do perfil de Construtora
- [x] Criar tela de perfil para o módulo Construtora

### Documentação de Domínio Personalizado
- [x] Criar documentação para configuração de domínio personalizado
- [x] Documentar passos para registro de domínio
- [x] Documentar configuração de DNS
- [x] Documentar hospedagem da política em servidor permanente


---

## Sprint v12.0 - Rebranding para Manual Deluxe e Domínio Personalizado

### Rebranding
- [x] Atualizar nome do app de "Manual Deluxe" para "Manual Deluxe" no app.config.ts
- [x] Atualizar nome em todas as telas de perfil
- [x] Atualizar nome no site institucional
- [x] Atualizar nome na documentação

### Domínio Personalizado manualdeluxe.com
- [x] Atualizar URLs da política de privacidade para manualdeluxe.com
- [x] Atualizar URLs no código do app
- [x] Criar variável de ambiente centralizada para URLs

### Hospedagem Permanente
- [x] Configurar projeto no Vercel para hospedagem
- [x] Fazer deploy da política de privacidade
- [x] Fazer deploy da landing page institucional
- [x] Configurar domínio personalizado no Vercel

### Landing Page
- [x] Criar landing page profissional responsiva
- [x] Incluir hero section com CTA
- [x] Incluir seção de benefícios
- [x] Incluir formulário de contato
- [x] Otimizar para SEO

### Documentação DNS
- [x] Gerar instruções completas de configuração DNS
- [x] Incluir registros A, CNAME e TXT
- [x] Documentar verificação de domínio
- [x] Criar checklist de validação


---

## Sprint v13.0 - Deploy Completo no Vercel

### Deploy Realizado
- [x] Instalar Vercel CLI
- [x] Configurar autenticação com token
- [x] Corrigir vercel.json para site estático
- [x] Fazer deploy de produção
- [x] Adicionar domínio manualdeluxe.com no Vercel
- [x] Adicionar subdomínio www.manualdeluxe.com
- [x] Testar URLs de produção
- [x] Criar documentação de configuração DNS final

### URLs Ativas
- [x] https://manualdeluxe.vercel.app (landing page)
- [x] https://manualdeluxe.vercel.app/privacy-policy (política)

### Aguardando Configuração DNS
- [ ] Configurar registros A no GoDaddy
- [ ] Aguardar propagação DNS (1-48h)
- [ ] Verificar ativação de SSL
- [ ] Testar https://manualdeluxe.com


---

## Sprint v13.1 - Atualização de Versão para Google Play Console

### Correção de Versão
- [x] Incrementar versionCode de 2 para 3 (Android)
- [x] Incrementar buildNumber de "2" para "3" (iOS)
- [x] Atualizar version para "1.0.2"
- [x] Garantir compatibilidade com Google Play Console


---

## Sprint v14.0 - Screenshots para Lojas de Aplicativos

### Screenshots do Módulo Proprietário
- [ ] Tela inicial com manuais e garantias
- [ ] Tela de detalhes de manual
- [ ] Tela de tickets/solicitações
- [ ] Tela de perfil

### Screenshots do Módulo Técnico AT
- [ ] Dashboard de atendimentos
- [ ] Lista de tickets pendentes
- [ ] Detalhes de vistoria
- [ ] Tela de perfil

### Screenshots do Módulo Síndico
- [ ] Dashboard consolidado
- [ ] Lista de imóveis gerenciados
- [ ] Relatórios e estatísticas
- [ ] Tela de perfil

### Screenshots do Módulo Construtora
- [ ] Dashboard de projetos
- [ ] Registro de etapas de obra
- [ ] Documentação técnica
- [ ] Tela de perfil

### Organização
- [ ] Criar diretório de screenshots
- [ ] Nomear arquivos seguindo padrão das lojas
- [ ] Criar documento com descrições para cada screenshot
- [ ] Preparar versões para diferentes tamanhos de tela


---

## Sprint v15.0 - Integração e Importação de Banco de Dados - Módulo AT

### 📋 Fase 1: Planejamento e Análise de Dados

#### 1.1 Mapeamento de Dados Existentes
- [ ] Identificar fonte de dados atual (planilhas Excel, sistema legado, banco SQL)
- [ ] Documentar estrutura de dados existente (campos, tipos, relacionamentos)
- [ ] Mapear campos obrigatórios vs opcionais
- [ ] Identificar dados duplicados ou inconsistentes
- [ ] Criar dicionário de dados com glossário de termos

#### 1.2 Definição de Modelo de Dados AT
- [ ] Revisar schema do banco de dados (tabela `tickets`, `technicians`, `properties`)
- [ ] Validar relacionamentos entre entidades (ticket → property → owner)
- [ ] Definir campos customizáveis por cliente
- [ ] Estabelecer regras de negócio (SLA, prioridades, status)
- [ ] Documentar fluxo de estados do ticket (aberto → em andamento → concluído)

#### 1.3 Análise de Volume e Performance
- [ ] Estimar volume inicial de dados (quantidade de tickets históricos)
- [ ] Definir estratégia de importação (batch, incremental, full load)
- [ ] Planejar janela de manutenção para importação
- [ ] Configurar índices de banco para otimização
- [ ] Estabelecer limites de timeout e retry

---

### 🔧 Fase 2: Desenvolvimento de Ferramentas de Importação

#### 2.1 API de Importação em Massa
- [ ] Criar endpoint `/api/import/tickets` (POST) para upload de CSV/Excel
- [ ] Implementar parser de arquivos (suporte a CSV, XLSX, JSON)
- [ ] Adicionar validação de schema com Zod
- [ ] Implementar processamento em lote (batch de 100 registros)
- [ ] Criar sistema de fila para importações grandes (>1000 registros)
- [ ] Adicionar logs detalhados de progresso

#### 2.2 Interface de Upload no Dashboard AT
- [ ] Criar tela "Importar Dados" no módulo AT
- [ ] Adicionar componente de drag-and-drop para upload de arquivo
- [ ] Implementar preview dos dados antes da importação
- [ ] Mostrar barra de progresso em tempo real
- [ ] Exibir relatório de erros e sucessos após importação
- [ ] Permitir download de template CSV/Excel

#### 2.3 Validação e Transformação de Dados
- [ ] Validar formato de CPF/CNPJ
- [ ] Validar formato de telefone (normalizar para E.164)
- [ ] Validar formato de email
- [ ] Validar datas (converter para ISO 8601)
- [ ] Normalizar endereços (CEP, estado, cidade)
- [ ] Detectar e mesclar registros duplicados
- [ ] Aplicar regras de negócio (status válidos, prioridades)

#### 2.4 Tratamento de Erros e Rollback
- [ ] Implementar transações de banco (all-or-nothing)
- [ ] Criar sistema de rollback automático em caso de falha
- [ ] Gerar relatório de erros com linha e campo específico
- [ ] Permitir correção e reimportação de registros com erro
- [ ] Criar backup automático antes de importação
- [ ] Implementar modo "dry-run" (simulação sem salvar)

---

### 🔄 Fase 3: Migração de Dados Legados

#### 3.1 Extração de Dados do Sistema Antigo
- [ ] Conectar ao banco de dados legado (MySQL, PostgreSQL, SQL Server)
- [ ] Criar scripts SQL de extração por entidade
- [ ] Exportar dados para formato intermediário (CSV/JSON)
- [ ] Validar integridade dos dados exportados
- [ ] Documentar mapeamento de campos antigos → novos

#### 3.2 Transformação e Limpeza
- [ ] Remover registros órfãos (tickets sem imóvel associado)
- [ ] Normalizar valores de enumerações (status, prioridade, tipo)
- [ ] Converter códigos legados para IDs do novo sistema
- [ ] Preencher campos obrigatórios faltantes com valores padrão
- [ ] Aplicar regras de negócio atualizadas

#### 3.3 Carga Incremental
- [ ] Implementar importação por lotes (1000 registros por vez)
- [ ] Criar checkpoint de progresso (retomar em caso de falha)
- [ ] Validar integridade referencial após cada lote
- [ ] Gerar relatório de progresso em tempo real
- [ ] Notificar administrador ao concluir

---

### ✅ Fase 4: Validação e Testes

#### 4.1 Testes Unitários
- [ ] Testar parser de CSV com dados válidos
- [ ] Testar parser com dados inválidos (campos faltando)
- [ ] Testar validação de CPF/CNPJ
- [ ] Testar validação de email e telefone
- [ ] Testar detecção de duplicatas
- [ ] Testar rollback em caso de erro

#### 4.2 Testes de Integração
- [ ] Testar importação de 10 tickets via API
- [ ] Testar importação de 1000 tickets (performance)
- [ ] Testar importação com relacionamentos (ticket → property → owner)
- [ ] Testar importação incremental (adicionar novos sem duplicar)
- [ ] Testar importação com erros parciais (alguns registros falham)

#### 4.3 Testes de Aceitação
- [ ] Importar dados reais de cliente piloto
- [ ] Validar dados no dashboard AT (visualização correta)
- [ ] Verificar filtros e buscas funcionando
- [ ] Testar relatórios e estatísticas com dados importados
- [ ] Coletar feedback do cliente piloto

#### 4.4 Validação de Dados Importados
- [ ] Verificar contagem de registros (origem vs destino)
- [ ] Validar integridade referencial (foreign keys)
- [ ] Verificar campos obrigatórios preenchidos
- [ ] Validar datas e timestamps
- [ ] Conferir cálculos agregados (total de tickets por status)

---

### 📚 Fase 5: Documentação e Treinamento

#### 5.1 Documentação Técnica
- [ ] Criar guia de API de importação (endpoints, payloads)
- [ ] Documentar schema de banco de dados AT
- [ ] Criar diagrama ER (Entity-Relationship)
- [ ] Documentar regras de validação e transformação
- [ ] Criar troubleshooting guide para erros comuns

#### 5.2 Documentação de Usuário
- [ ] Criar manual de importação passo a passo
- [ ] Gravar vídeo tutorial de importação via interface
- [ ] Criar template de CSV/Excel com exemplos
- [ ] Documentar formato de cada campo (tipo, tamanho, exemplo)
- [ ] Criar FAQ de importação

#### 5.3 Treinamento da Equipe
- [ ] Treinar equipe de suporte em importação de dados
- [ ] Treinar equipe de implantação em migração de clientes
- [ ] Criar checklist de implantação para novos clientes
- [ ] Documentar casos de uso comuns (migração, carga inicial, atualização)

---

### 🚀 Fase 6: Implantação e Go-Live

#### 6.1 Preparação de Ambiente
- [ ] Configurar banco de dados de produção
- [ ] Criar backup completo antes da importação
- [ ] Configurar monitoramento de performance
- [ ] Alocar recursos de servidor (CPU, memória, disco)
- [ ] Configurar alertas de erro e falha

#### 6.2 Importação Piloto
- [ ] Selecionar cliente piloto (volume médio de dados)
- [ ] Executar importação em ambiente de homologação
- [ ] Validar dados importados com cliente
- [ ] Coletar métricas de performance (tempo, taxa de erro)
- [ ] Ajustar configurações baseado em feedback

#### 6.3 Importação em Produção
- [ ] Agendar janela de manutenção com cliente
- [ ] Executar backup completo do banco
- [ ] Executar importação em modo dry-run
- [ ] Executar importação real
- [ ] Validar dados importados
- [ ] Notificar cliente de conclusão

#### 6.4 Monitoramento Pós-Importação
- [ ] Monitorar performance do banco (queries lentas)
- [ ] Verificar logs de erro nas primeiras 24h
- [ ] Coletar feedback de usuários AT
- [ ] Ajustar índices de banco se necessário
- [ ] Documentar lições aprendidas

---

### 🔐 Fase 7: Segurança e Compliance

#### 7.1 Proteção de Dados Sensíveis
- [ ] Implementar criptografia de dados em trânsito (HTTPS)
- [ ] Implementar criptografia de dados em repouso (AES-256)
- [ ] Anonimizar dados de teste (LGPD compliance)
- [ ] Implementar controle de acesso (RBAC)
- [ ] Auditar logs de acesso a dados sensíveis

#### 7.2 Conformidade LGPD
- [ ] Obter consentimento para processamento de dados
- [ ] Implementar direito de exclusão (right to be forgotten)
- [ ] Implementar direito de portabilidade (exportar dados)
- [ ] Documentar finalidade de cada campo de dados
- [ ] Criar política de retenção de dados

#### 7.3 Auditoria e Rastreabilidade
- [ ] Registrar timestamp de cada importação
- [ ] Registrar usuário responsável pela importação
- [ ] Registrar origem dos dados (arquivo, sistema legado)
- [ ] Criar trilha de auditoria de alterações
- [ ] Implementar versionamento de registros

---

### 📊 Fase 8: Otimização e Melhoria Contínua

#### 8.1 Performance e Escalabilidade
- [ ] Otimizar queries de importação (bulk insert)
- [ ] Implementar cache de validações repetidas
- [ ] Paralelizar processamento de lotes
- [ ] Implementar compressão de arquivos grandes
- [ ] Configurar auto-scaling de recursos

#### 8.2 Automação
- [ ] Criar job agendado para importação incremental
- [ ] Implementar sincronização automática com sistemas externos
- [ ] Criar webhook para notificar conclusão de importação
- [ ] Implementar retry automático em caso de falha temporária
- [ ] Criar dashboard de monitoramento de importações

#### 8.3 Melhorias Futuras
- [ ] Adicionar suporte a mais formatos (XML, Parquet)
- [ ] Implementar importação via API REST de terceiros
- [ ] Criar marketplace de integrações pré-configuradas
- [ ] Implementar machine learning para detecção de anomalias
- [ ] Adicionar suporte a importação de anexos (fotos, PDFs)

---

### 📦 Entregáveis

- [ ] API de importação documentada e testada
- [ ] Interface de upload no dashboard AT
- [ ] Template de CSV/Excel para importação
- [ ] Documentação técnica completa
- [ ] Manual de usuário com vídeo tutorial
- [ ] Scripts de migração de dados legados
- [ ] Relatório de validação de dados importados
- [ ] Checklist de implantação para novos clientes

---

### 🎯 Critérios de Sucesso

- [ ] Importação de 10.000 tickets em menos de 5 minutos
- [ ] Taxa de erro inferior a 1% (com relatório detalhado)
- [ ] Rollback automático em caso de falha
- [ ] Interface intuitiva (usuário não técnico consegue importar)
- [ ] Documentação completa e atualizada
- [ ] Zero downtime durante importação
- [ ] Compliance 100% com LGPD
- [ ] Feedback positivo de 90%+ dos clientes piloto

---

### ⚡ Quick Wins (Prioridade Alta)

1. **Template CSV/Excel** - Criar e disponibilizar para download (2h)
2. **Endpoint de importação básico** - Aceitar CSV e salvar no banco (4h)
3. **Validação de campos obrigatórios** - Retornar erros claros (2h)
4. **Interface de upload simples** - Drag-and-drop + preview (4h)
5. **Relatório de erros** - Mostrar linha e campo com problema (2h)

**Total Quick Wins: 14 horas de desenvolvimento**

---

### 📅 Cronograma Sugerido

| Fase | Duração | Responsável |
|------|---------|-------------|
| Fase 1: Planejamento | 1 semana | Tech Lead + Product Owner |
| Fase 2: Desenvolvimento | 2 semanas | Backend + Frontend Devs |
| Fase 3: Migração | 1 semana | Data Engineer |
| Fase 4: Testes | 1 semana | QA Team |
| Fase 5: Documentação | 3 dias | Tech Writer |
| Fase 6: Implantação Piloto | 1 semana | DevOps + Support |
| Fase 7: Segurança | Paralelo | Security Team |
| Fase 8: Otimização | Contínuo | Performance Team |

**Total: 6-7 semanas para implantação completa**

---

### 🛠️ Stack Tecnológico Recomendado

**Backend:**
- tRPC para API de importação
- Zod para validação de schema
- Papa Parse para parsing de CSV
- ExcelJS para parsing de XLSX
- BullMQ para fila de processamento
- Drizzle ORM para transações de banco

**Frontend:**
- React Native Expo para interface mobile
- react-dropzone para upload de arquivos
- react-query para gerenciamento de estado
- recharts para visualização de progresso

**Infraestrutura:**
- PostgreSQL com índices otimizados
- Redis para cache e fila
- S3 para armazenamento de arquivos temporários
- CloudWatch para monitoramento

---

### 📞 Contatos e Suporte

**Equipe de Dados:**
- Data Engineer: [nome@manualdeluxe.com]
- Backend Lead: [nome@manualdeluxe.com]

**Suporte Técnico:**
- Email: suporte@manualdeluxe.com
- Slack: #importacao-dados
- Documentação: https://manualdeluxe.com/docs/importacao


---

## Sprint v16.0 - Implementação de Sistema de Importação de Dados AT

### API de Importação
- [x] Criar schema Zod para validação de tickets
- [x] Implementar endpoint POST /api/import/tickets
- [x] Adicionar parser de CSV customizado
- [x] Implementar validação de campos obrigatórios
- [x] Adicionar processamento em lote (batch de 100)
- [x] Implementar rollback automático em caso de erro
- [x] Criar logs detalhados de importação

### Templates de Importação
- [x] Criar template CSV com exemplos
- [x] Criar documentação detalhada (INSTRUCOES_IMPORTACAO.md)
- [x] Adicionar 10 exemplos realistas no template
- [x] Disponibilizar templates para download via API
- [x] Criar endpoint tRPC getTemplate

### Interface de Upload
- [x] Criar tela "Importar Dados" no módulo AT
- [x] Implementar seleção de arquivo (DocumentPicker)
- [x] Adicionar preview de dados antes da importação
- [x] Mostrar estatísticas de validação em tempo real
- [x] Exibir relatório de erros e sucessos
- [x] Permitir download de relatório de erros
- [x] Adicionar modo dry-run (preview)

### Testes
- [x] Testar importação de CSV válido
- [x] Testar importação com dados inválidos
- [x] Testar processamento em lote
- [x] Testar rollback em caso de erro
- [x] Testar normalização de valores em português
- [x] Testar geração de relatório de erros
- [x] 11 testes automatizados passando


---

## Sprint v17.0 - Sistema de Controle de Acesso e Melhorias de Importação

### Sistema de Gestão de Usuários e Permissões
- [x] Criar tabela users_roles (master, manager, technician, owner)
- [x] Criar tabela managers_approval (gestores aprovados pelo master)
- [x] Implementar middleware de autorização (masterOnly)
- [x] Criar endpoint para listar gestores pendentes
- [x] Criar endpoint para aprovar/rejeitar gestores
- [x] Criar schemas Drizzle ORM para gestão
- [x] Adicionar validação de permissões em rotas sensíveis
- [ ] Criar interface de gestão de usuários para master

### Log de Acesso e Auditoria
- [x] Criar tabela access_logs (user_id, action, timestamp, ip, details)
- [x] Implementar middleware de logging automático
- [x] Registrar todas as ações de importação
- [x] Registrar aprovações de gestores (trigger)
- [x] Criar router de auditoria com filtros
- [x] Implementar exportação de logs em CSV
- [x] Adicionar estatísticas de auditoria
- [ ] Criar dashboard de auditoria para master

### Conexão com Banco de Dados Real
- [x] Implementar inserção real no importRouter
- [x] Adicionar logging de importações
- [x] Integrar com db.createTicket
- [x] Adicionar tratamento de erros por registro
- [x] Converter prioridades para formato do banco
- [ ] Atualizar schema do banco com tabela tickets (já existe)
- [ ] Adicionar transação para rollback automático
- [ ] Validar integridade referencial (property_id, technician_id)

### Histórico de Importações
- [x] Criar tabela import_history
- [x] Criar tabela import_errors
- [x] Criar funções SQL (start_import, complete_import)
- [x] Criar views para estatísticas
- [ ] Registrar metadados de cada importação
- [ ] Criar endpoint para listar histórico
- [ ] Criar interface de consulta no dashboard AT
- [ ] Adicionar filtros por data e status
- [ ] Permitir download de arquivo original importado

### Replicação para Outros Módulos
- [ ] Criar schemas para Patologias
- [ ] Criar schemas para As-Built
- [ ] Criar schemas para Manutenções
- [ ] Criar templates CSV para cada módulo
- [ ] Criar routers de importação
- [ ] Criar interfaces de importação
- [ ] Adicionar testes para cada módulo
