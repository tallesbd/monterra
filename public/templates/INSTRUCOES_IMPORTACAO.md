# 📋 Instruções de Importação de Tickets - Manual Deluxe

## Como Usar o Template

1. **Baixe o template** `template_importacao_tickets.csv`
2. **Abra no Excel, Google Sheets ou editor de texto**
3. **Preencha seus dados** seguindo o formato dos exemplos
4. **Salve como CSV** (formato UTF-8)
5. **Faça upload** no módulo AT → Importar Dados

---

## 📊 Campos do Template

### Campos Obrigatórios

| Campo | Descrição | Formato | Exemplo |
|-------|-----------|---------|---------|
| `title` | Título do ticket | Texto (5-200 caracteres) | `Vazamento no banheiro` |
| `status` | Status atual | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` | `OPEN` |
| `priority` | Prioridade | `LOW`, `MEDIUM`, `HIGH`, `URGENT` | `HIGH` |
| `category` | Categoria | Texto (3-100 caracteres) | `Hidráulica` |
| `property_unit` | Número da unidade | Texto (1-20 caracteres) | `1504` |

### Campos Opcionais

| Campo | Descrição | Formato | Exemplo |
|-------|-----------|---------|---------|
| `description` | Descrição detalhada | Texto | `Torneira pingando constantemente` |
| `technician_email` | Email do técnico | Email válido | `joao@at.com` |
| `created_at` | Data de criação | ISO 8601 | `2024-12-27T10:00:00Z` |
| `scheduled_at` | Data agendada | ISO 8601 | `2024-12-28T14:00:00Z` |

---

## ✅ Valores Aceitos

### Status

- `OPEN` - Aberto (novo ticket)
- `IN_PROGRESS` - Em andamento (técnico trabalhando)
- `RESOLVED` - Resolvido (aguardando aprovação)
- `CLOSED` - Fechado (concluído)

**Aceita também em português:**
- `ABERTO` → `OPEN`
- `EM ANDAMENTO` → `IN_PROGRESS`
- `RESOLVIDO` → `RESOLVED`
- `FECHADO` → `CLOSED`

### Prioridade

- `LOW` - Baixa (não urgente)
- `MEDIUM` - Média (normal)
- `HIGH` - Alta (importante)
- `URGENT` - Urgente (crítico)

**Aceita também em português:**
- `BAIXA` → `LOW`
- `MÉDIA` → `MEDIUM`
- `ALTA` → `HIGH`
- `URGENTE` → `URGENT`

### Categorias Comuns

- Hidráulica
- Elétrica
- Climatização
- Pintura
- Serralheria
- Revestimento
- Esquadria
- Jardinagem
- Limpeza
- Outros

---

## 📅 Formato de Datas

Use o formato **ISO 8601**: `YYYY-MM-DDTHH:MM:SSZ`

**Exemplos:**
- `2024-12-27T10:00:00Z` - 27 de dezembro de 2024, 10:00 UTC
- `2024-12-28T14:30:00Z` - 28 de dezembro de 2024, 14:30 UTC

**Dica:** Se não souber o horário exato, use `T00:00:00Z`

---

## ⚠️ Erros Comuns

### ❌ Erro: "Campo obrigatório vazio"
**Solução:** Preencha todos os campos obrigatórios (title, status, priority, category, property_unit)

### ❌ Erro: "Status inválido"
**Solução:** Use apenas: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`

### ❌ Erro: "Email inválido"
**Solução:** Verifique o formato do email (deve conter @ e domínio válido)

### ❌ Erro: "Unidade não encontrada"
**Solução:** Verifique se o número da unidade existe no cadastro

### ❌ Erro: "Data inválida"
**Solução:** Use formato ISO 8601: `YYYY-MM-DDTHH:MM:SSZ`

---

## 💡 Dicas

1. **Deixe campos vazios** se não tiver a informação (exceto obrigatórios)
2. **Use vírgula** apenas para separar campos, não dentro do texto
3. **Evite caracteres especiais** em títulos e descrições
4. **Teste com poucos registros** primeiro (5-10 linhas)
5. **Salve backup** do arquivo original antes de importar

---

## 📞 Suporte

**Dúvidas?**
- Email: suporte@manualdeluxe.com
- WhatsApp: +55 21 99999-9999
- Chat: Disponível no dashboard

---

**Última atualização:** 27 de dezembro de 2024  
**Versão:** 1.0.0
