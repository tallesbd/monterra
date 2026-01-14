# Guia de Configuração DNS - GoDaddy para Manual Deluxe

## Objetivo
Configurar o domínio **manualdeluxe.com** para apontar para o site hospedado no Vercel.

---

## Passo a Passo

### 1. Acessar o GoDaddy

1. Acesse [https://www.godaddy.com](https://www.godaddy.com)
2. Clique em **Sign In** (Entrar) no canto superior direito
3. Faça login com suas credenciais

---

### 2. Acessar Gerenciamento de Domínios

1. Após o login, clique no seu nome/avatar no canto superior direito
2. Selecione **My Products** (Meus Produtos)
3. Localize o domínio **manualdeluxe.com** na lista
4. Clique no botão **DNS** ou **Manage DNS** (Gerenciar DNS)

---

### 3. Configurar Registros A

Na página de gerenciamento de DNS, você verá uma lista de registros. Faça as seguintes alterações:

#### Registro A para o domínio raiz (@)

| Campo | Valor |
|-------|-------|
| **Type** | A |
| **Name** | @ |
| **Value** | 76.76.21.21 |
| **TTL** | 600 (ou 1 Hour) |

**Como fazer:**
1. Se já existir um registro A com Name "@", clique no ícone de lápis (editar)
2. Altere o campo **Value** para `76.76.21.21`
3. Clique em **Save** (Salvar)

Se não existir:
1. Clique em **Add** (Adicionar)
2. Selecione **Type: A**
3. Preencha os campos conforme a tabela acima
4. Clique em **Save**

---

#### Registro A para www

| Campo | Valor |
|-------|-------|
| **Type** | A |
| **Name** | www |
| **Value** | 76.76.21.21 |
| **TTL** | 600 (ou 1 Hour) |

**Como fazer:**
1. Se já existir um registro A com Name "www", clique no ícone de lápis (editar)
2. Altere o campo **Value** para `76.76.21.21`
3. Clique em **Save** (Salvar)

Se não existir:
1. Clique em **Add** (Adicionar)
2. Selecione **Type: A**
3. Preencha os campos conforme a tabela acima
4. Clique em **Save**

---

### 4. Remover Registros Conflitantes (Se Necessário)

Se existirem registros CNAME ou outros registros A apontando para outros IPs, você deve:

1. **Deletar** registros A que apontam para IPs diferentes de `76.76.21.21`
2. **Deletar** registros CNAME para "@" ou "www" (se existirem)

> ⚠️ **Importante:** Não delete registros MX (email) ou TXT (verificação) a menos que saiba o que está fazendo.

---

### 5. Verificar Configuração Final

Após salvar, sua configuração DNS deve parecer assim:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | @ | 76.76.21.21 | 600 |
| A | www | 76.76.21.21 | 600 |
| NS | @ | (nameservers do GoDaddy) | - |
| ... | ... | (outros registros) | ... |

---

## Após a Configuração

### Propagação DNS

- A propagação pode levar de **15 minutos a 48 horas**
- Normalmente, leva cerca de **1-2 horas**

### Verificar se Funcionou

Você pode verificar a propagação em:
- [https://dnschecker.org](https://dnschecker.org) - Digite `manualdeluxe.com`
- [https://www.whatsmydns.net](https://www.whatsmydns.net) - Digite `manualdeluxe.com`

Quando os registros A mostrarem `76.76.21.21` em vários servidores, a propagação está completa.

### Ativar SSL no Vercel

1. Acesse [https://vercel.com](https://vercel.com)
2. Vá para o projeto **manualdeluxe-website**
3. Clique em **Settings** > **Domains**
4. O Vercel detectará automaticamente o DNS configurado
5. O certificado SSL será emitido automaticamente

---

## URLs Finais

Após a propagação completa, seu site estará disponível em:

- **https://manualdeluxe.com** (domínio principal)
- **https://www.manualdeluxe.com** (com www)
- **https://manualdeluxe.vercel.app** (URL do Vercel - sempre funciona)

---

## Suporte

Se tiver problemas:
1. Verifique se os registros foram salvos corretamente
2. Aguarde mais tempo para propagação
3. Entre em contato com o suporte do GoDaddy: [https://www.godaddy.com/help](https://www.godaddy.com/help)

---

## Resumo Rápido

```
Registro 1:
  Type: A
  Name: @
  Value: 76.76.21.21
  TTL: 600

Registro 2:
  Type: A
  Name: www
  Value: 76.76.21.21
  TTL: 600
```

Salve ambos e aguarde a propagação!
