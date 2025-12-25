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
- [ ] Sincronização de dados com backend (banco de dados)
- [x] Upload de fotos para servidor S3
- [x] Notificações push em tempo real
- [x] Relatórios gerenciais em PDF
- [ ] Dashboard de analytics
- [ ] Integração com sistemas de construtoras
- [x] Calendário de manutenções com lembretes
- [x] Checklist de inspeção configurável
- [ ] Exportação certificada de provas
- [ ] Modo offline com sincronização
- [ ] Integração com BIM/IFC
- [ ] Reconhecimento de imagem com IA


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

