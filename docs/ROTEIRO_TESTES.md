# Roteiro de Testes - Manual Deluxe v1.0.3

**Documento:** Roteiro de Testes em Dispositivo Real  
**Versão do App:** 1.0.3 (versionCode 4, buildNumber 4)  
**Data:** Janeiro 2026  
**Autor:** Manus AI  
**Objetivo:** Validar funcionalidades críticas do aplicativo Manual Deluxe antes da publicação na Google Play Store e App Store.

---

## 1. Preparação do Ambiente de Testes

### 1.1 Dispositivos Recomendados

Para garantir cobertura adequada, os testes devem ser realizados em dispositivos representativos do público-alvo, abrangendo diferentes tamanhos de tela, versões de sistema operacional e fabricantes.

| Categoria | Especificação Mínima | Especificação Recomendada |
|-----------|---------------------|---------------------------|
| **Android** | Android 10, 4GB RAM, tela 5.5" | Android 13+, 6GB RAM, tela 6.5" |
| **iOS** | iPhone 11, iOS 15 | iPhone 14 Pro, iOS 17+ |
| **Conexão** | Wi-Fi 10 Mbps | Wi-Fi 50 Mbps + 4G/5G |

### 1.2 Pré-requisitos

Antes de iniciar os testes, certifique-se de que o ambiente está configurado corretamente. Instale o aplicativo via Expo Go (desenvolvimento) ou TestFlight/Google Play Console (produção). Prepare dados de teste incluindo 5 imóveis fictícios, 10 tickets de exemplo, 3 usuários de cada perfil (Proprietário, Técnico AT, Síndico, Construtora) e 1 arquivo CSV com 50 registros para importação.

### 1.3 Credenciais de Teste

Configure contas de teste para cada perfil de usuário. O usuário Master deve ter email `master@manualdeluxe.com` com permissões totais. O Técnico AT deve usar `tecnico@manualdeluxe.com` com acesso ao módulo de assistência técnica. O Síndico deve ter `sindico@manualdeluxe.com` com acesso ao dashboard consolidado. O Proprietário deve usar `proprietario@manualdeluxe.com` com acesso limitado ao seu imóvel. A Construtora deve ter `construtora@manualdeluxe.com` com acesso ao registro de etapas de obra.

---

## 2. Testes de Autenticação e Onboarding

### 2.1 Primeiro Acesso

**Objetivo:** Validar fluxo de onboarding para novos usuários.

**Passos:**

1. Abra o aplicativo pela primeira vez em um dispositivo limpo (sem dados salvos)
2. Verifique se a tela de onboarding é exibida automaticamente com 4 passos
3. Navegue pelos 4 passos usando o botão "Próximo" e valide as animações
4. No último passo, toque em "Começar" e verifique redirecionamento para tela de planos
5. Teste o botão "Pular" no primeiro passo e confirme que vai direto para tela de planos

**Resultado Esperado:** O onboarding deve ser fluido, com animações suaves (60fps), progress bar funcionando corretamente e redirecionamento automático para escolha de planos. O botão "Pular" deve funcionar em qualquer passo.

**Critérios de Aceitação:**
- ✅ Onboarding exibido apenas no primeiro acesso
- ✅ Animações executando sem travamentos
- ✅ Progress bar refletindo passo atual
- ✅ Botão "Pular" funcional
- ✅ Redirecionamento correto para tela de planos

### 2.2 Seleção de Plano

**Objetivo:** Validar tela de escolha de planos e oferta early bird.

**Passos:**

1. Na tela de planos, verifique se os 3 planos estão visíveis (Starter, Professional, Enterprise)
2. Toque no toggle "Mensal/Anual" e confirme atualização de preços e cálculo de economia
3. Verifique se o banner Early Bird exibe corretamente as vagas restantes
4. Toque em "Iniciar Trial Gratuito" no plano Professional
5. Confirme que o trial de 30 dias é ativado e o usuário é redirecionado

**Resultado Esperado:** A tela deve exibir claramente os 3 planos com preços, features e badges. O toggle mensal/anual deve atualizar preços instantaneamente com animação suave. O banner Early Bird deve mostrar vagas restantes (máximo 10) e descontos aplicados. O badge "MAIS POPULAR" deve estar visível no plano Professional.

**Critérios de Aceitação:**
- ✅ 3 planos visíveis com preços corretos
- ✅ Toggle mensal/anual funcional
- ✅ Banner Early Bird com contador de vagas
- ✅ Badge "MAIS POPULAR" no Professional
- ✅ Botão "Iniciar Trial" funcional
- ✅ Desconto visual (preço riscado + badge)

### 2.3 Login e Logout

**Objetivo:** Validar fluxo de autenticação OAuth.

**Passos:**

1. Na tela de login, toque em "Entrar com Google"
2. Complete o fluxo OAuth no navegador
3. Verifique redirecionamento para dashboard correto baseado no perfil
4. Acesse o perfil e toque em "Sair"
5. Confirme que o logout foi realizado e a tela de login é exibida

**Resultado Esperado:** O login OAuth deve abrir navegador externo, solicitar permissões do Google e redirecionar de volta ao app com sessão ativa. O dashboard exibido deve corresponder ao perfil do usuário (Proprietário → Home, Técnico AT → Chamados, Síndico → Dashboard Consolidado, Construtora → Etapas de Obra). O logout deve limpar sessão e redirecionar para tela de login.

**Critérios de Aceitação:**
- ✅ OAuth abrindo navegador corretamente
- ✅ Redirecionamento após login bem-sucedido
- ✅ Dashboard correto por perfil
- ✅ Logout limpando sessão
- ✅ Persistência de sessão após fechar app

---

## 3. Testes do Módulo Proprietário

### 3.1 Visualização de Manuais

**Objetivo:** Validar acesso e visualização de manuais digitais.

**Passos:**

1. Faça login como Proprietário
2. Na tab "Manuais", verifique lista de manuais disponíveis
3. Toque em um manual e confirme abertura do PDF
4. Teste zoom, scroll e navegação entre páginas
5. Teste download do manual para acesso offline

**Resultado Esperado:** A lista de manuais deve exibir nome, categoria e data de upload. O PDF deve abrir em visualizador nativo com controles de zoom, scroll e navegação. O download deve salvar o arquivo localmente e permitir acesso offline. A interface deve ser responsiva e sem travamentos.

**Critérios de Aceitação:**
- ✅ Lista de manuais carregando corretamente
- ✅ PDF abrindo sem erros
- ✅ Zoom e scroll funcionais
- ✅ Download para acesso offline
- ✅ Indicador de progresso durante download

### 3.2 Criação de Ticket

**Objetivo:** Validar criação de chamado de assistência técnica.

**Passos:**

1. Na tab "Tickets", toque no botão "+" (criar ticket)
2. Preencha o formulário: Título, Descrição, Categoria, Prioridade
3. Toque no ícone de ajuda (?) em cada campo e verifique tooltips explicativos
4. Adicione 2 fotos usando a câmera ou galeria
5. Toque em "Criar Ticket" e confirme criação

**Resultado Esperado:** O formulário deve exibir HelpIcon em todos os campos. Os tooltips devem mostrar título, descrição e exemplos práticos. O campo de fotos deve permitir adicionar múltiplas imagens via câmera ou galeria. Após criação, o ticket deve aparecer na lista com status "Aguardando Atendimento" e notificar o técnico responsável.

**Critérios de Aceitação:**
- ✅ HelpIcon visível em todos os campos
- ✅ Tooltips com exemplos práticos
- ✅ Upload de múltiplas fotos funcional
- ✅ Validação de campos obrigatórios
- ✅ Ticket criado e visível na lista
- ✅ Notificação enviada ao técnico

### 3.3 Acompanhamento de Ticket

**Objetivo:** Validar visualização de status e histórico de tickets.

**Passos:**

1. Na lista de tickets, toque em um ticket existente
2. Verifique detalhes: título, descrição, fotos, status, data de criação
3. Verifique histórico de atualizações (timeline)
4. Adicione um comentário e confirme envio
5. Verifique se o comentário aparece no histórico

**Resultado Esperado:** A tela de detalhes deve exibir todas as informações do ticket de forma organizada. O histórico deve mostrar timeline com data/hora de cada atualização. O campo de comentários deve permitir texto e fotos. Comentários devem aparecer instantaneamente no histórico com nome do autor e timestamp.

**Critérios de Aceitação:**
- ✅ Detalhes completos do ticket
- ✅ Timeline de histórico funcional
- ✅ Comentários enviados com sucesso
- ✅ Fotos exibidas em galeria
- ✅ Status atualizado em tempo real

---

## 4. Testes do Módulo Técnico AT

### 4.1 Gestão de Chamados

**Objetivo:** Validar atribuição e atualização de tickets.

**Passos:**

1. Faça login como Técnico AT
2. Na tab "Chamados", verifique lista de tickets pendentes
3. Toque em um ticket e mude o status para "Em Atendimento"
4. Adicione uma atualização com texto e foto
5. Finalize o ticket mudando status para "Concluído"

**Resultado Esperado:** A lista deve mostrar tickets ordenados por prioridade (Alta → Média → Baixa) e data. A mudança de status deve ser instantânea com animação de feedback. Atualizações devem ser salvas no histórico com timestamp. O proprietário deve receber notificação a cada mudança de status.

**Critérios de Aceitação:**
- ✅ Lista ordenada por prioridade
- ✅ Mudança de status funcional
- ✅ Atualizações salvas no histórico
- ✅ Notificações enviadas ao proprietário
- ✅ Filtros por status e prioridade

### 4.2 Importação de Dados

**Objetivo:** Validar sistema de importação em massa de tickets.

**Passos:**

1. Na tab "Importar", toque em "Selecionar Arquivo"
2. Escolha o arquivo CSV de teste (50 registros)
3. Aguarde processamento e verifique preview dos dados
4. Revise estatísticas: total de registros, válidos, inválidos
5. Toque em "Confirmar Importação" e aguarde conclusão

**Resultado Esperado:** O seletor de arquivo deve aceitar CSV e Excel. O preview deve mostrar primeiras 10 linhas com validação em tempo real. As estatísticas devem exibir contadores de registros válidos, inválidos e duplicados. A importação deve processar em lote (100 registros por vez) com barra de progresso. Ao final, deve exibir relatório detalhado com sucessos e erros.

**Critérios de Aceitação:**
- ✅ Seleção de arquivo CSV/Excel funcional
- ✅ Preview com validação em tempo real
- ✅ Estatísticas precisas
- ✅ Barra de progresso durante importação
- ✅ Relatório final com erros detalhados
- ✅ Download de template CSV disponível

### 4.3 Registro de Vistorias

**Objetivo:** Validar criação de laudos de vistoria.

**Passos:**

1. Na tab "Vistorias", toque em "Nova Vistoria"
2. Preencha dados: Imóvel, Data, Tipo de Vistoria
3. Adicione itens verificados com status (Conforme/Não Conforme)
4. Adicione fotos para cada item não conforme
5. Finalize e gere PDF do laudo

**Resultado Esperado:** O formulário deve ter HelpIcon em todos os campos. A lista de itens deve permitir adicionar/remover dinamicamente. Fotos devem ser associadas a itens específicos. O PDF gerado deve conter cabeçalho com logo, dados da vistoria, tabela de itens e fotos anexadas. O laudo deve ser salvo localmente e enviado por email automaticamente.

**Critérios de Aceitação:**
- ✅ Formulário com HelpIcon
- ✅ Adição dinâmica de itens
- ✅ Fotos associadas a itens
- ✅ PDF gerado corretamente
- ✅ Envio automático por email

---

## 5. Testes do Módulo Síndico

### 5.1 Dashboard Consolidado

**Objetivo:** Validar visualização de estatísticas globais.

**Passos:**

1. Faça login como Síndico
2. Verifique cards de estatísticas: Total de Imóveis, Tickets Abertos, Tickets Concluídos, Taxa de Resolução
3. Verifique gráfico de tickets por mês (últimos 6 meses)
4. Verifique gráfico de tickets por categoria
5. Teste filtros por período (7 dias, 30 dias, 6 meses, 1 ano)

**Resultado Esperado:** Os cards devem exibir números atualizados em tempo real com animação de contagem. Os gráficos devem usar Chart.js com cores da paleta do app. O filtro de período deve atualizar gráficos instantaneamente. A tela deve ser responsiva e funcionar em modo retrato e paisagem.

**Critérios de Aceitação:**
- ✅ Cards com estatísticas corretas
- ✅ Gráficos renderizando corretamente
- ✅ Filtros de período funcionais
- ✅ Animações suaves
- ✅ Responsividade em diferentes orientações

### 5.2 Gestão de Imóveis

**Objetivo:** Validar cadastro e edição de imóveis.

**Passos:**

1. Na tab "Imóveis", toque em "Adicionar Imóvel"
2. Preencha: Bloco, Apartamento, Proprietário, Área (m²), Vagas de Garagem
3. Toque nos HelpIcons e verifique exemplos
4. Salve o imóvel e confirme aparição na lista
5. Edite o imóvel e altere o proprietário

**Resultado Esperado:** O formulário deve validar campos obrigatórios antes de salvar. Os HelpIcons devem mostrar exemplos práticos (ex: "Bloco A, Torre 1, Edifício Principal"). A lista deve exibir imóveis ordenados por bloco e apartamento. A edição deve atualizar dados instantaneamente.

**Critérios de Aceitação:**
- ✅ Validação de campos obrigatórios
- ✅ HelpIcons com exemplos práticos
- ✅ Lista ordenada corretamente
- ✅ Edição funcional
- ✅ Busca por bloco/apartamento

### 5.3 Relatórios

**Objetivo:** Validar geração de relatórios em PDF e CSV.

**Passos:**

1. Na tab "Relatórios", selecione "Relatório de Tickets"
2. Escolha período: Último mês
3. Escolha formato: PDF
4. Toque em "Gerar Relatório" e aguarde processamento
5. Verifique download e abertura do PDF

**Resultado Esperado:** O relatório deve ser gerado em até 10 segundos. O PDF deve conter cabeçalho com logo e período, tabela com todos os tickets do período (título, categoria, status, data), gráficos de distribuição por categoria e status, e rodapé com data de geração. O arquivo deve ser salvo na pasta Downloads e aberto automaticamente.

**Critérios de Aceitação:**
- ✅ Geração em até 10 segundos
- ✅ PDF formatado corretamente
- ✅ Dados precisos no relatório
- ✅ Gráficos incluídos
- ✅ Download e abertura automáticos

---

## 6. Testes do Módulo Construtora

### 6.1 Registro de Etapas de Obra

**Objetivo:** Validar cadastro de etapas e acompanhamento de progresso.

**Passos:**

1. Faça login como Construtora
2. Na tab "Etapas", toque em "Nova Etapa"
3. Preencha: Nome da Etapa, Data Prevista, Responsável
4. Adicione fotos do progresso
5. Marque etapa como "Concluída" e adicione data de conclusão

**Resultado Esperado:** O formulário deve ter HelpIcon explicando cada campo. As fotos devem ser organizadas em galeria com data de upload. A marcação como concluída deve atualizar barra de progresso geral da obra. O histórico deve registrar quem marcou como concluída e quando.

**Critérios de Aceitação:**
- ✅ HelpIcon em todos os campos
- ✅ Upload de fotos funcional
- ✅ Barra de progresso atualizada
- ✅ Histórico de alterações
- ✅ Notificação ao síndico

### 6.2 Personalização de Marca

**Objetivo:** Validar sistema de white label para construtoras.

**Passos:**

1. Na tab "Marca", toque em "Personalizar"
2. Faça upload de logo da construtora (PNG, 512x512px)
3. Selecione cores: Primária (azul), Secundária (cinza), Acento (laranja)
4. Escolha fonte: Montserrat
5. Preencha informações: Nome da Empresa, Slogan
6. Toque em "Salvar" e verifique preview em tempo real

**Resultado Esperado:** O upload de logo deve aceitar PNG, JPG e SVG até 5MB. O seletor de cores deve mostrar 6 presets + seletor customizado. O preview deve atualizar instantaneamente ao mudar cores ou fonte. Após salvar, o tema deve ser aplicado em todo o módulo Construtora (header, botões, cards).

**Critérios de Aceitação:**
- ✅ Upload de logo funcional
- ✅ Seletor de cores com presets
- ✅ Preview em tempo real
- ✅ Tema aplicado corretamente
- ✅ Informações salvas no banco

### 6.3 Compartilhamento de Manuais

**Objetivo:** Validar envio de manuais para proprietários.

**Passos:**

1. Na tab "Manuais", toque em "Novo Manual"
2. Faça upload de PDF (Manual do Proprietário)
3. Selecione imóveis destinatários (todos ou específicos)
4. Adicione descrição e categoria
5. Toque em "Publicar" e confirme envio

**Resultado Esperado:** O upload deve aceitar PDF até 50MB com barra de progresso. A seleção de destinatários deve permitir escolher todos os imóveis ou filtrar por bloco. Após publicação, os proprietários devem receber notificação push e o manual deve aparecer na tab "Manuais" do módulo Proprietário.

**Critérios de Aceitação:**
- ✅ Upload de PDF funcional
- ✅ Seleção de destinatários
- ✅ Notificação push enviada
- ✅ Manual visível para proprietários
- ✅ Controle de versões

---

## 7. Testes do Módulo Master

### 7.1 Gestão de Usuários

**Objetivo:** Validar aprovação de gestores e controle de permissões.

**Passos:**

1. Faça login como Master
2. No dashboard, verifique lista de "Gestores Pendentes"
3. Toque em um gestor pendente e revise informações
4. Toque em "Aprovar" e confirme ação
5. Verifique se o gestor aparece na lista de "Usuários Ativos"

**Resultado Esperado:** A lista de pendentes deve mostrar nome, email, empresa e data de solicitação. A aprovação deve ser instantânea com feedback visual (animação de sucesso). O gestor aprovado deve receber email de confirmação e poder fazer login imediatamente. O log de auditoria deve registrar quem aprovou e quando.

**Critérios de Aceitação:**
- ✅ Lista de pendentes atualizada
- ✅ Aprovação instantânea
- ✅ Email de confirmação enviado
- ✅ Log de auditoria registrado
- ✅ Botão "Rejeitar" funcional

### 7.2 Logs de Auditoria

**Objetivo:** Validar visualização e exportação de logs.

**Passos:**

1. Na tab "Auditoria", verifique lista de logs recentes
2. Aplique filtro: Categoria "Importação", Últimos 7 dias
3. Verifique detalhes de um log específico
4. Toque em "Exportar CSV" e aguarde download
5. Abra o CSV e verifique dados

**Resultado Esperado:** A lista deve mostrar data/hora, usuário, ação e detalhes. Os filtros devem atualizar lista instantaneamente. O CSV exportado deve conter todas as colunas: timestamp, user_id, user_email, action, ip_address, details. O arquivo deve ser salvo na pasta Downloads com nome `auditoria_YYYY-MM-DD.csv`.

**Critérios de Aceitação:**
- ✅ Lista de logs carregando corretamente
- ✅ Filtros funcionais
- ✅ Detalhes completos por log
- ✅ Exportação CSV funcional
- ✅ Dados precisos no CSV

### 7.3 Configurações do Sistema

**Objetivo:** Validar alteração de configurações globais.

**Passos:**

1. Na tab "Configurações", acesse "Geral"
2. Altere "Nome do Sistema" de "Manual Deluxe" para "Manual Deluxe PRO"
3. Altere "Email de Suporte" para `suporte@manualdeluxe.com`
4. Toque em "Salvar" e confirme
5. Faça logout e login novamente para verificar mudanças

**Resultado Esperado:** As configurações devem ser salvas instantaneamente no banco de dados. Após salvar, uma notificação de sucesso deve aparecer. As mudanças devem ser refletidas em todo o sistema (nome no header, email em formulários de contato). O log de auditoria deve registrar a alteração.

**Critérios de Aceitação:**
- ✅ Configurações salvas corretamente
- ✅ Notificação de sucesso
- ✅ Mudanças refletidas no sistema
- ✅ Log de auditoria registrado
- ✅ Validação de campos obrigatórios

---

## 8. Testes de Performance

### 8.1 Tempo de Carregamento

**Objetivo:** Validar performance de carregamento de telas.

**Procedimento:** Meça o tempo de carregamento das principais telas usando ferramentas de profiling do React Native. Registre os tempos em uma tabela e compare com os benchmarks esperados.

| Tela | Tempo Esperado | Tempo Real | Status |
|------|----------------|------------|--------|
| Splash Screen | < 2s | _____ | ⬜ |
| Login | < 1s | _____ | ⬜ |
| Dashboard Proprietário | < 2s | _____ | ⬜ |
| Lista de Tickets | < 1.5s | _____ | ⬜ |
| Detalhes do Ticket | < 1s | _____ | ⬜ |
| Dashboard Síndico | < 3s | _____ | ⬜ |
| Importação (preview) | < 2s | _____ | ⬜ |

**Critérios de Aceitação:** Todas as telas devem carregar dentro do tempo esperado em conexão Wi-Fi de 10 Mbps. Telas com gráficos podem ter até 3 segundos. Loading indicators devem ser exibidos durante carregamento.

### 8.2 Consumo de Memória

**Objetivo:** Validar uso eficiente de memória RAM.

**Procedimento:** Use o profiler de memória do Android Studio ou Xcode para monitorar consumo durante uso normal do app por 10 minutos. Navegue por todas as telas principais e execute operações pesadas (importação, geração de PDF).

**Critérios de Aceitação:**
- ✅ Consumo médio < 200 MB
- ✅ Pico máximo < 400 MB
- ✅ Sem memory leaks detectados
- ✅ Garbage collection eficiente

### 8.3 Uso de Bateria

**Objetivo:** Validar consumo de bateria durante uso prolongado.

**Procedimento:** Com o dispositivo totalmente carregado, use o app continuamente por 1 hora executando operações típicas (criar tickets, visualizar manuais, navegar entre telas). Registre percentual de bateria consumido.

**Critérios de Aceitação:**
- ✅ Consumo < 10% em 1 hora de uso ativo
- ✅ Sem aquecimento excessivo do dispositivo
- ✅ Background tasks otimizados

---

## 9. Testes de Conectividade

### 9.1 Modo Offline

**Objetivo:** Validar funcionalidades disponíveis sem internet.

**Passos:**

1. Com o app aberto, ative o modo avião
2. Tente acessar lista de tickets salvos localmente
3. Tente criar um novo ticket (deve ser enfileirado)
4. Tente visualizar manuais baixados previamente
5. Desative modo avião e verifique sincronização automática

**Resultado Esperado:** O app deve detectar perda de conexão e exibir banner informativo. Dados salvos localmente (tickets, manuais) devem permanecer acessíveis. Ações offline (criar ticket, adicionar comentário) devem ser enfileiradas. Ao restaurar conexão, deve sincronizar automaticamente com feedback visual.

**Critérios de Aceitação:**
- ✅ Banner de "Sem conexão" exibido
- ✅ Dados locais acessíveis
- ✅ Ações enfileiradas corretamente
- ✅ Sincronização automática ao reconectar
- ✅ Resolução de conflitos de dados

### 9.2 Conexão Lenta

**Objetivo:** Validar comportamento em conexão 3G lenta.

**Procedimento:** Use ferramentas de throttling de rede (Chrome DevTools, Network Link Conditioner) para simular conexão 3G (750 Kbps, 100ms latency). Execute operações típicas e observe comportamento.

**Critérios de Aceitação:**
- ✅ Loading indicators visíveis durante requisições
- ✅ Timeout de requisições configurado (30s)
- ✅ Retry automático em caso de falha
- ✅ Mensagens de erro claras
- ✅ Imagens carregadas em resolução reduzida

### 9.3 Reconexão Automática

**Objetivo:** Validar recuperação após perda temporária de conexão.

**Passos:**

1. Durante upload de arquivo (importação CSV), ative modo avião
2. Aguarde 5 segundos e desative modo avião
3. Verifique se o upload é retomado automaticamente
4. Confirme conclusão do upload sem erros

**Resultado Esperado:** O app deve pausar o upload ao detectar perda de conexão. Ao reconectar, deve retomar do ponto onde parou (upload resumable). Uma notificação deve informar "Reconectado, retomando upload...". O arquivo deve ser enviado completamente sem necessidade de reiniciar.

**Critérios de Aceitação:**
- ✅ Upload pausado ao perder conexão
- ✅ Retomada automática ao reconectar
- ✅ Notificação de reconexão
- ✅ Upload completado com sucesso
- ✅ Sem duplicação de dados

---

## 10. Testes de Segurança

### 10.1 Autenticação

**Objetivo:** Validar segurança do fluxo de login.

**Passos:**

1. Tente acessar telas protegidas sem estar logado (deve redirecionar para login)
2. Faça login e verifique se o token JWT é armazenado de forma segura
3. Tente fazer login com credenciais inválidas (deve exibir erro)
4. Após 3 tentativas falhas, verifique se há bloqueio temporário
5. Teste expiração de sessão (após 24 horas de inatividade)

**Critérios de Aceitação:**
- ✅ Rotas protegidas redirecionando para login
- ✅ Token JWT armazenado em SecureStore (iOS) ou EncryptedSharedPreferences (Android)
- ✅ Mensagens de erro claras para credenciais inválidas
- ✅ Bloqueio temporário após 3 tentativas (15 minutos)
- ✅ Sessão expirando após 24h de inatividade

### 10.2 Autorização

**Objetivo:** Validar controle de permissões por perfil.

**Passos:**

1. Faça login como Proprietário
2. Tente acessar rota do Técnico AT (deve ser bloqueado)
3. Tente acessar rota do Master (deve ser bloqueado)
4. Faça login como Técnico AT
5. Tente aprovar gestor (deve ser bloqueado, apenas Master)

**Critérios de Aceitação:**
- ✅ Rotas protegidas por perfil
- ✅ Mensagens de erro claras para acesso negado
- ✅ Redirecionamento para dashboard correto
- ✅ Logs de tentativas de acesso não autorizado
- ✅ Middleware de autorização funcionando

### 10.3 Proteção de Dados

**Objetivo:** Validar criptografia e proteção de dados sensíveis.

**Passos:**

1. Inspecione armazenamento local (AsyncStorage, SecureStore)
2. Verifique se senhas não são armazenadas em texto plano
3. Verifique se dados sensíveis (CPF, email) estão criptografados
4. Teste comunicação HTTPS (todas as requisições devem usar SSL)
5. Verifique se logs não expõem dados sensíveis

**Critérios de Aceitação:**
- ✅ Senhas nunca armazenadas localmente
- ✅ Dados sensíveis criptografados
- ✅ Todas as requisições via HTTPS
- ✅ Certificado SSL válido
- ✅ Logs sem dados sensíveis

---

## 11. Testes de Acessibilidade

### 11.1 Leitores de Tela

**Objetivo:** Validar compatibilidade com TalkBack (Android) e VoiceOver (iOS).

**Passos:**

1. Ative TalkBack/VoiceOver nas configurações do dispositivo
2. Navegue pelo app usando gestos de acessibilidade
3. Verifique se todos os botões têm labels descritivos
4. Verifique se imagens têm alt text
5. Teste formulários e confirme que campos são anunciados corretamente

**Critérios de Aceitação:**
- ✅ Todos os elementos interativos têm accessibilityLabel
- ✅ Imagens têm accessibilityHint descritivo
- ✅ Ordem de navegação lógica
- ✅ Formulários anunciando erros de validação
- ✅ Feedback sonoro para ações importantes

### 11.2 Contraste de Cores

**Objetivo:** Validar legibilidade para usuários com deficiência visual.

**Procedimento:** Use ferramentas de análise de contraste (WebAIM Contrast Checker) para validar todas as combinações de cores no app. O contraste mínimo deve ser 4.5:1 para texto normal e 3:1 para texto grande (18pt+).

**Critérios de Aceitação:**
- ✅ Texto principal com contraste ≥ 4.5:1
- ✅ Títulos com contraste ≥ 3:1
- ✅ Botões com contraste ≥ 3:1
- ✅ Modo escuro com contraste adequado
- ✅ Ícones distinguíveis

### 11.3 Tamanho de Fonte

**Objetivo:** Validar suporte a ajuste de tamanho de fonte do sistema.

**Passos:**

1. Nas configurações do dispositivo, aumente o tamanho da fonte para "Grande"
2. Abra o app e verifique se os textos aumentaram proporcionalmente
3. Verifique se não há overflow ou textos cortados
4. Teste com fonte "Muito Grande" (máximo do sistema)
5. Verifique se a interface permanece usável

**Critérios de Aceitação:**
- ✅ Textos escalando corretamente
- ✅ Sem overflow ou textos cortados
- ✅ Layout responsivo a mudanças de fonte
- ✅ Botões e campos mantendo tamanho mínimo tocável (44x44pt)
- ✅ Interface usável em todos os tamanhos

---

## 12. Testes de Usabilidade

### 12.1 Navegação

**Objetivo:** Validar intuitividade da navegação entre telas.

**Procedimento:** Peça a 3 usuários sem conhecimento prévio do app para executar tarefas específicas (criar ticket, visualizar manual, importar dados) sem instruções. Observe dificuldades e registre tempo de conclusão.

**Tarefas:**

1. Criar um novo ticket de manutenção
2. Visualizar um manual específico
3. Importar arquivo CSV de tickets
4. Alterar foto de perfil
5. Gerar relatório de tickets do último mês

**Critérios de Aceitação:**
- ✅ 80% dos usuários completam tarefas sem ajuda
- ✅ Tempo médio por tarefa < 2 minutos
- ✅ Menos de 3 cliques para ações principais
- ✅ Feedback positivo sobre intuitividade
- ✅ Taxa de erro < 10%

### 12.2 Feedback Visual

**Objetivo:** Validar clareza de feedback para ações do usuário.

**Checklist:**

- ✅ Botões mudam de cor ao serem pressionados
- ✅ Loading indicators visíveis durante operações demoradas
- ✅ Mensagens de sucesso após ações importantes (criar ticket, salvar configuração)
- ✅ Mensagens de erro claras e acionáveis
- ✅ Animações suaves e não intrusivas
- ✅ Haptic feedback em ações críticas (iOS)

### 12.3 Tratamento de Erros

**Objetivo:** Validar clareza de mensagens de erro.

**Cenários:**

1. **Erro de rede:** "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente."
2. **Erro de validação:** "O campo 'Título' é obrigatório e deve ter no mínimo 5 caracteres."
3. **Erro de permissão:** "Você não tem permissão para acessar esta funcionalidade. Entre em contato com o administrador."
4. **Erro de upload:** "Falha ao enviar arquivo. Verifique se o arquivo não está corrompido e tente novamente."
5. **Erro de autenticação:** "Sessão expirada. Faça login novamente para continuar."

**Critérios de Aceitação:**
- ✅ Mensagens em português claro
- ✅ Indicação do problema e solução
- ✅ Botões de ação (Tentar Novamente, Cancelar)
- ✅ Logs detalhados para debugging
- ✅ Sem mensagens técnicas expostas ao usuário

---

## 13. Testes de Integração

### 13.1 Notificações Push

**Objetivo:** Validar envio e recebimento de notificações.

**Passos:**

1. Garanta que o app tem permissão para notificações
2. Como Proprietário, crie um ticket
3. Verifique se o Técnico AT recebe notificação push
4. Toque na notificação e confirme abertura do ticket correto
5. Teste notificações em background, foreground e com app fechado

**Critérios de Aceitação:**
- ✅ Notificações recebidas em até 5 segundos
- ✅ Toque na notificação abre tela correta
- ✅ Notificações funcionando em todos os estados do app
- ✅ Badge count atualizado no ícone do app
- ✅ Som e vibração configuráveis

### 13.2 Sincronização de Dados

**Objetivo:** Validar sincronização entre dispositivos.

**Passos:**

1. Faça login no mesmo usuário em 2 dispositivos diferentes
2. No dispositivo A, crie um ticket
3. No dispositivo B, atualize a lista de tickets (pull to refresh)
4. Verifique se o ticket criado no dispositivo A aparece no dispositivo B
5. No dispositivo B, adicione um comentário ao ticket
6. No dispositivo A, verifique se o comentário aparece

**Critérios de Aceitação:**
- ✅ Dados sincronizados em até 10 segundos
- ✅ Pull to refresh funcional
- ✅ Notificação de novos dados disponíveis
- ✅ Resolução de conflitos automática
- ✅ Sincronização bidirecional

### 13.3 Integração com APIs Externas

**Objetivo:** Validar integração com serviços externos (se aplicável).

**Checklist:**

- ✅ OAuth com Google funcionando
- ✅ Upload de arquivos para S3
- ✅ Envio de emails via SendGrid/AWS SES
- ✅ Geração de PDFs via WeasyPrint
- ✅ Notificações push via Firebase Cloud Messaging
- ✅ Tratamento de erros de API
- ✅ Retry automático em caso de falha temporária

---

## 14. Testes de Regressão

### 14.1 Funcionalidades Principais

**Objetivo:** Garantir que funcionalidades existentes não foram quebradas por novas implementações.

**Checklist Rápido:**

- ✅ Login e logout funcionais
- ✅ Criação de tickets funcionando
- ✅ Visualização de manuais funcionando
- ✅ Dashboard carregando estatísticas corretas
- ✅ Importação de dados funcionando
- ✅ Geração de relatórios funcionando
- ✅ Notificações sendo enviadas
- ✅ Personalização de marca funcionando
- ✅ Sistema de planos funcionando
- ✅ Onboarding exibido corretamente

### 14.2 Casos de Borda

**Objetivo:** Validar comportamento em situações extremas.

**Cenários:**

1. **Lista vazia:** Exibir mensagem "Nenhum ticket encontrado" com ilustração
2. **Lista muito grande:** Scroll infinito com paginação (50 itens por página)
3. **Texto muito longo:** Truncar com "..." e botão "Ver mais"
4. **Imagem muito grande:** Redimensionar automaticamente para 1920x1080px
5. **Arquivo corrompido:** Exibir erro "Arquivo inválido ou corrompido"
6. **Dados inválidos no CSV:** Ignorar linha e registrar no relatório de erros
7. **Sessão expirada durante ação:** Salvar estado e solicitar login novamente

**Critérios de Aceitação:**
- ✅ Mensagens de estado vazio claras
- ✅ Performance mantida com listas grandes
- ✅ Textos longos não quebrando layout
- ✅ Imagens grandes não causando crash
- ✅ Arquivos corrompidos tratados gracefully
- ✅ Dados inválidos não impedindo importação parcial
- ✅ Estado preservado após re-login

---

## 15. Checklist Final de Entrega

### 15.1 Preparação para Produção

Antes de enviar o build para as lojas, verifique:

- ✅ Versão atualizada no app.config.ts (1.0.3, versionCode 4, buildNumber 4)
- ✅ Todos os testes deste roteiro executados e aprovados
- ✅ Logs de debug desabilitados em produção
- ✅ Chaves de API de produção configuradas
- ✅ Certificados SSL válidos
- ✅ Política de privacidade acessível em https://manualdeluxe.com/privacy-policy
- ✅ Termos de uso acessíveis
- ✅ Ícones e splash screens em todas as resoluções
- ✅ Screenshots para lojas (mínimo 4 por plataforma)
- ✅ Descrição da loja revisada e otimizada para SEO

### 15.2 Documentação

Certifique-se de que a documentação está completa:

- ✅ README.md atualizado com instruções de instalação
- ✅ CHANGELOG.md com histórico de versões
- ✅ Documentação de API atualizada
- ✅ Guia de contribuição (CONTRIBUTING.md)
- ✅ Roteiro de testes (este documento)
- ✅ Manual do usuário (PDF)
- ✅ Vídeos tutoriais (opcional)

### 15.3 Monitoramento

Configure ferramentas de monitoramento antes do lançamento:

- ✅ Sentry para tracking de erros
- ✅ Google Analytics para métricas de uso
- ✅ Firebase Performance Monitoring
- ✅ Crashlytics para relatórios de crash
- ✅ Logs centralizados (CloudWatch, Datadog)
- ✅ Alertas configurados para erros críticos

---

## 16. Template de Relatório de Bugs

Ao encontrar bugs durante os testes, use este template para reportá-los:

```markdown
### Bug: [Título curto e descritivo]

**Severidade:** 🔴 Crítico / 🟠 Alto / 🟡 Médio / 🟢 Baixo

**Módulo:** Proprietário / Técnico AT / Síndico / Construtora / Master

**Descrição:**
[Descrição detalhada do problema]

**Passos para Reproduzir:**
1. [Passo 1]
2. [Passo 2]
3. [Passo 3]

**Resultado Esperado:**
[O que deveria acontecer]

**Resultado Atual:**
[O que está acontecendo]

**Ambiente:**
- Dispositivo: [iPhone 14 Pro / Samsung Galaxy S23]
- OS: [iOS 17.2 / Android 13]
- Versão do App: [1.0.3]
- Conexão: [Wi-Fi / 4G / Offline]

**Screenshots/Vídeos:**
[Anexar evidências]

**Logs:**
```
[Colar logs relevantes]
```

**Impacto:**
[Quantos usuários são afetados? Bloqueia funcionalidade crítica?]

**Prioridade Sugerida:** P0 / P1 / P2 / P3
```

---

## 17. Conclusão

Este roteiro de testes cobre todas as funcionalidades críticas do Manual Deluxe v1.0.3. A execução completa deve levar aproximadamente **8-10 horas** com uma equipe de 2-3 testadores. Recomenda-se executar os testes em ciclos iterativos, priorizando funcionalidades críticas (autenticação, criação de tickets, importação de dados) antes de funcionalidades secundárias (personalização de marca, relatórios).

Após a conclusão dos testes, compile um relatório final com estatísticas de aprovação, lista de bugs encontrados e recomendações para correções antes do lançamento. Bugs críticos (🔴) devem ser corrigidos antes da publicação. Bugs de alta prioridade (🟠) devem ser corrigidos na primeira atualização pós-lançamento.

**Contato para Suporte:**
- Email: suporte@manualdeluxe.com
- Website: https://manualdeluxe.com
- Documentação: https://manualdeluxe.com/docs

---

**Última Atualização:** Janeiro 2026  
**Autor:** Manus AI  
**Versão do Documento:** 1.0
