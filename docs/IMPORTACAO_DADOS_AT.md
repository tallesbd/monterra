# 📊 Guia de Importação de Dados - Módulo AT (Assistência Técnica)

## Manual Deluxe - Sistema de Gestão de Edifícios de Luxo

---

## 🎯 Objetivo

Este documento descreve o processo completo de integração e importação de dados para o módulo de Assistência Técnica (AT) do Manual Deluxe, garantindo uma implantação simplificada, ágil e eficaz para novos clientes.

---

## 📋 Visão Geral do Processo

```
┌─────────────────┐
│ 1. Preparação   │
│ - Coleta dados  │
│ - Validação     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. Transformação│
│ - Normalização  │
│ - Limpeza       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 3. Importação   │
│ - Upload        │
│ - Validação     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 4. Validação    │
│ - Conferência   │
│ - Testes        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 5. Go-Live      │
│ - Treinamento   │
│ - Monitoramento │
└─────────────────┘
```

---

## 🗂️ Estrutura de Dados

### Entidades Principais

#### 1. **Tickets (Solicitações de Manutenção)**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| `id` | UUID | Sim | Identificador único | `550e8400-e29b-41d4-a716-446655440000` |
| `title` | String(200) | Sim | Título da solicitação | `Vazamento no banheiro` |
| `description` | Text | Não | Descrição detalhada | `Vazamento na torneira...` |
| `status` | Enum | Sim | Status atual | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` |
| `priority` | Enum | Sim | Prioridade | `LOW`, `MEDIUM`, `HIGH`, `URGENT` |
| `category` | String(100) | Sim | Categoria | `Hidráulica`, `Elétrica`, `Pintura` |
| `property_id` | UUID | Sim | ID do imóvel | `550e8400-...` |
| `technician_id` | UUID | Não | ID do técnico | `660f9511-...` |
| `created_at` | Timestamp | Sim | Data de criação | `2024-12-27T15:30:00Z` |
| `updated_at` | Timestamp | Sim | Última atualização | `2024-12-27T16:45:00Z` |
| `scheduled_at` | Timestamp | Não | Data agendada | `2024-12-28T10:00:00Z` |
| `resolved_at` | Timestamp | Não | Data de resolução | `2024-12-28T14:30:00Z` |
| `sla_deadline` | Timestamp | Não | Prazo SLA | `2024-12-29T15:30:00Z` |

#### 2. **Properties (Imóveis)**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| `id` | UUID | Sim | Identificador único | `770g0622-...` |
| `unit_number` | String(20) | Sim | Número da unidade | `1504`, `Bloco A - 302` |
| `building_id` | UUID | Sim | ID do edifício | `880h1733-...` |
| `owner_id` | UUID | Sim | ID do proprietário | `990i2844-...` |
| `address` | String(300) | Sim | Endereço completo | `Av. Atlântica, 1500` |
| `city` | String(100) | Sim | Cidade | `Rio de Janeiro` |
| `state` | String(2) | Sim | Estado (UF) | `RJ` |
| `zip_code` | String(10) | Sim | CEP | `22021-001` |
| `area_sqm` | Decimal | Não | Área em m² | `250.50` |

#### 3. **Technicians (Técnicos AT)**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| `id` | UUID | Sim | Identificador único | `aa0j3955-...` |
| `name` | String(200) | Sim | Nome completo | `João Silva` |
| `email` | String(255) | Sim | Email | `joao.silva@at.com` |
| `phone` | String(20) | Sim | Telefone | `+5521987654321` |
| `cpf` | String(14) | Sim | CPF | `123.456.789-00` |
| `specialties` | Array | Não | Especialidades | `["Hidráulica", "Elétrica"]` |
| `active` | Boolean | Sim | Ativo/Inativo | `true` |

---

## 📥 Formatos de Importação Suportados

### 1. CSV (Comma-Separated Values)

**Vantagens:**
- ✅ Formato universal, compatível com Excel, Google Sheets
- ✅ Leve e rápido para grandes volumes
- ✅ Fácil de editar manualmente

**Exemplo: tickets.csv**

```csv
title,description,status,priority,category,property_unit,technician_email,created_at
Vazamento no banheiro,Torneira pingando,OPEN,HIGH,Hidráulica,1504,joao@at.com,2024-12-27T10:00:00Z
Ar-condicionado com defeito,Não liga,IN_PROGRESS,MEDIUM,Climatização,1505,maria@at.com,2024-12-26T14:30:00Z
```

### 2. Excel (XLSX)

**Vantagens:**
- ✅ Suporta múltiplas abas (tickets, properties, technicians)
- ✅ Formatação visual (cores, validação de dados)
- ✅ Familiar para usuários não técnicos

**Estrutura:**
- Aba 1: `Tickets`
- Aba 2: `Imóveis`
- Aba 3: `Técnicos`

### 3. JSON

**Vantagens:**
- ✅ Estrutura hierárquica (relacionamentos aninhados)
- ✅ Ideal para integração com APIs
- ✅ Suporta tipos complexos (arrays, objetos)

**Exemplo: tickets.json**

```json
{
  "tickets": [
    {
      "title": "Vazamento no banheiro",
      "description": "Torneira pingando",
      "status": "OPEN",
      "priority": "HIGH",
      "category": "Hidráulica",
      "property": {
        "unit_number": "1504",
        "building": "Edifício Atlântico"
      },
      "technician": {
        "email": "joao@at.com"
      },
      "created_at": "2024-12-27T10:00:00Z"
    }
  ]
}
```

---

## 🔄 Fluxo de Importação Detalhado

### Passo 1: Preparação dos Dados

#### 1.1 Coleta de Dados do Sistema Legado

**Opção A: Exportação Manual**
1. Acesse o sistema antigo
2. Exporte relatório de tickets (últimos 12 meses)
3. Exporte cadastro de imóveis
4. Exporte cadastro de técnicos
5. Salve em formato CSV ou Excel

**Opção B: Extração Automática (SQL)**

```sql
-- Exemplo: Extrair tickets do sistema legado
SELECT 
  t.id,
  t.titulo AS title,
  t.descricao AS description,
  CASE t.status
    WHEN 1 THEN 'OPEN'
    WHEN 2 THEN 'IN_PROGRESS'
    WHEN 3 THEN 'RESOLVED'
    ELSE 'CLOSED'
  END AS status,
  CASE t.prioridade
    WHEN 1 THEN 'LOW'
    WHEN 2 THEN 'MEDIUM'
    WHEN 3 THEN 'HIGH'
    WHEN 4 THEN 'URGENT'
  END AS priority,
  c.nome AS category,
  i.numero_unidade AS property_unit,
  tec.email AS technician_email,
  t.data_criacao AS created_at
FROM tickets t
LEFT JOIN categorias c ON t.categoria_id = c.id
LEFT JOIN imoveis i ON t.imovel_id = i.id
LEFT JOIN tecnicos tec ON t.tecnico_id = tec.id
WHERE t.data_criacao >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
ORDER BY t.data_criacao DESC;
```

#### 1.2 Limpeza e Normalização

**Checklist de Limpeza:**

- [ ] Remover linhas duplicadas
- [ ] Remover linhas com campos obrigatórios vazios
- [ ] Normalizar status (ABERTO → OPEN, EM ANDAMENTO → IN_PROGRESS)
- [ ] Normalizar prioridades (BAIXA → LOW, ALTA → HIGH)
- [ ] Formatar datas para ISO 8601 (`YYYY-MM-DDTHH:MM:SSZ`)
- [ ] Formatar telefones para E.164 (`+5521987654321`)
- [ ] Validar CPF (remover pontos e traços, validar dígitos)
- [ ] Validar emails (formato válido)
- [ ] Normalizar CEP (formato `00000-000`)

**Script Python de Limpeza:**

```python
import pandas as pd
from datetime import datetime

# Carregar CSV
df = pd.read_csv('tickets_raw.csv')

# Remover duplicatas
df = df.drop_duplicates(subset=['title', 'property_unit', 'created_at'])

# Normalizar status
status_map = {
    'ABERTO': 'OPEN',
    'EM ANDAMENTO': 'IN_PROGRESS',
    'RESOLVIDO': 'RESOLVED',
    'FECHADO': 'CLOSED'
}
df['status'] = df['status'].map(status_map)

# Normalizar prioridades
priority_map = {
    'BAIXA': 'LOW',
    'MÉDIA': 'MEDIUM',
    'ALTA': 'HIGH',
    'URGENTE': 'URGENT'
}
df['priority'] = df['priority'].map(priority_map)

# Formatar datas
df['created_at'] = pd.to_datetime(df['created_at']).dt.strftime('%Y-%m-%dT%H:%M:%SZ')

# Salvar CSV limpo
df.to_csv('tickets_clean.csv', index=False)
print(f"✅ {len(df)} tickets limpos e prontos para importação")
```

---

### Passo 2: Upload e Validação

#### 2.1 Interface de Upload (Dashboard AT)

1. **Acesse o módulo AT** no Manual Deluxe
2. **Clique em "Importar Dados"** no menu lateral
3. **Selecione o tipo de importação:**
   - Tickets
   - Imóveis
   - Técnicos
4. **Faça upload do arquivo** (arraste ou clique)
5. **Aguarde o preview** dos dados

#### 2.2 Preview e Validação

A interface mostrará:

```
┌─────────────────────────────────────────────┐
│ Preview da Importação                       │
├─────────────────────────────────────────────┤
│ ✅ 1.234 registros válidos                  │
│ ⚠️  45 registros com avisos                 │
│ ❌ 12 registros com erros                   │
├─────────────────────────────────────────────┤
│ Erros Detectados:                           │
│ • Linha 5: Campo "status" inválido          │
│ • Linha 12: Campo "property_unit" vazio     │
│ • Linha 23: Email inválido                  │
├─────────────────────────────────────────────┤
│ [ Baixar Relatório de Erros ]               │
│ [ Corrigir e Reenviar ] [ Importar Válidos ]│
└─────────────────────────────────────────────┘
```

#### 2.3 Regras de Validação

**Validações Automáticas:**

| Campo | Validação | Erro se... |
|-------|-----------|------------|
| `title` | Obrigatório, 5-200 caracteres | Vazio ou muito curto |
| `status` | Enum válido | Valor não está em `[OPEN, IN_PROGRESS, RESOLVED, CLOSED]` |
| `priority` | Enum válido | Valor não está em `[LOW, MEDIUM, HIGH, URGENT]` |
| `property_unit` | Existe no cadastro | Unidade não encontrada |
| `technician_email` | Email válido + existe | Email inválido ou técnico não cadastrado |
| `created_at` | Data válida ISO 8601 | Formato inválido |
| `cpf` | 11 dígitos + validação | CPF inválido |
| `email` | Formato válido | Email inválido |
| `phone` | Formato E.164 | Telefone inválido |

---

### Passo 3: Importação em Lote

#### 3.1 Processamento

```
Iniciando importação de 1.234 tickets...

[████████████████░░░░] 75% (925/1234)
Tempo decorrido: 2m 15s
Tempo estimado: 45s

Progresso:
✅ 920 tickets importados
⏳ 5 em processamento
⚠️ 45 com avisos (importados com valores padrão)
❌ 12 com erros (não importados)
```

#### 3.2 Estratégia de Lote

- **Lote pequeno (< 100 registros):** Importação síncrona (resposta imediata)
- **Lote médio (100-1000 registros):** Importação assíncrona (notificação por email)
- **Lote grande (> 1000 registros):** Fila de processamento (dashboard de progresso)

#### 3.3 Tratamento de Erros

**Erro Parcial (alguns registros falham):**
- ✅ Registros válidos são importados
- ❌ Registros com erro são ignorados
- 📄 Relatório de erros é gerado para correção

**Erro Crítico (falha de banco, timeout):**
- 🔄 Rollback automático (nenhum registro é salvo)
- 📧 Notificação ao administrador
- 🔁 Opção de tentar novamente

---

### Passo 4: Validação Pós-Importação

#### 4.1 Checklist de Validação

- [ ] **Contagem de registros:** Origem = Destino?
- [ ] **Integridade referencial:** Todos os tickets têm imóvel válido?
- [ ] **Campos obrigatórios:** Nenhum campo obrigatório está vazio?
- [ ] **Datas:** Todas as datas estão no formato correto?
- [ ] **Status e prioridades:** Valores estão normalizados?
- [ ] **Duplicatas:** Nenhum registro foi duplicado?

#### 4.2 Queries de Validação

```sql
-- Verificar contagem
SELECT COUNT(*) FROM tickets WHERE created_at >= '2024-01-01';

-- Verificar tickets órfãos (sem imóvel)
SELECT COUNT(*) FROM tickets WHERE property_id IS NULL;

-- Verificar campos obrigatórios vazios
SELECT COUNT(*) FROM tickets 
WHERE title IS NULL OR status IS NULL OR priority IS NULL;

-- Verificar duplicatas
SELECT title, property_id, created_at, COUNT(*) 
FROM tickets 
GROUP BY title, property_id, created_at 
HAVING COUNT(*) > 1;
```

#### 4.3 Relatório de Importação

```markdown
# Relatório de Importação - 27/12/2024 15:30

## Resumo
- **Arquivo:** tickets_dezembro_2024.csv
- **Total de registros:** 1.234
- **Importados com sucesso:** 1.177 (95,4%)
- **Com avisos:** 45 (3,6%)
- **Com erros:** 12 (1,0%)
- **Tempo de processamento:** 3m 42s

## Detalhes
### ✅ Sucesso (1.177 registros)
- Status OPEN: 234
- Status IN_PROGRESS: 456
- Status RESOLVED: 387
- Status CLOSED: 100

### ⚠️ Avisos (45 registros)
- 30 tickets sem técnico atribuído (atribuído automaticamente)
- 15 tickets sem data agendada (agendado para próximo dia útil)

### ❌ Erros (12 registros)
- Linha 5: Unidade "9999" não encontrada
- Linha 12: Email "invalido@" inválido
- Linha 23: Status "PENDENTE" não reconhecido
- ... (ver arquivo completo: erros_detalhados.csv)

## Próximos Passos
1. Corrigir 12 registros com erro
2. Validar tickets importados no dashboard
3. Treinar equipe AT no novo sistema
```

---

## 🚀 Guia Rápido de Implantação (Quick Start)

### Para Clientes com Dados Simples (< 100 tickets)

**Tempo estimado: 30 minutos**

1. **Baixe o template** → [template_tickets.xlsx]
2. **Preencha os dados** (copie e cole do sistema antigo)
3. **Acesse Manual Deluxe** → Módulo AT → Importar Dados
4. **Faça upload** do arquivo
5. **Valide o preview** e clique em "Importar"
6. **Pronto!** Dados disponíveis no dashboard

### Para Clientes com Dados Complexos (> 1000 tickets)

**Tempo estimado: 1-2 semanas**

1. **Semana 1: Preparação**
   - Dia 1-2: Extração de dados do sistema legado
   - Dia 3-4: Limpeza e normalização
   - Dia 5: Importação em ambiente de homologação

2. **Semana 2: Validação e Go-Live**
   - Dia 1-2: Validação com equipe do cliente
   - Dia 3: Ajustes e correções
   - Dia 4: Importação em produção
   - Dia 5: Treinamento e monitoramento

---

## 📞 Suporte e Contato

**Equipe de Implantação:**
- Email: implantacao@manualdeluxe.com
- WhatsApp: +55 21 99999-9999
- Horário: Segunda a Sexta, 9h-18h

**Documentação:**
- Portal: https://manualdeluxe.com/docs
- Vídeos: https://manualdeluxe.com/tutoriais
- FAQ: https://manualdeluxe.com/faq

**Suporte Técnico:**
- Email: suporte@manualdeluxe.com
- Chat: Disponível no dashboard
- Telefone: 0800-123-4567

---

## 📚 Recursos Adicionais

- [Template CSV de Tickets](./templates/tickets_template.csv)
- [Template Excel Completo](./templates/importacao_completa.xlsx)
- [Script Python de Limpeza](./scripts/clean_data.py)
- [Vídeo Tutorial de Importação](https://manualdeluxe.com/videos/importacao)
- [FAQ de Importação](./FAQ_IMPORTACAO.md)

---

**Última atualização:** 27 de dezembro de 2024  
**Versão:** 1.0.0  
**Autor:** Equipe Manual Deluxe
