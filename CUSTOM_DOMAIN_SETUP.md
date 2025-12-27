# Configuração de Domínio Personalizado para Política de Privacidade

Este documento descreve os passos necessários para configurar um domínio personalizado para hospedar a política de privacidade do ManualLuxo em produção.

## Visão Geral

Atualmente, a política de privacidade está hospedada em uma URL temporária de desenvolvimento:
```
https://8082-i1o3rjmtahni1kytlfwz8-77406fa3.us2.manus.computer/privacy-policy.html
```

Para publicação na Google Play Store e uso em produção, é necessário hospedar a política em um domínio permanente, como:
```
https://manualluxo.com.br/privacy-policy.html
ou
https://politica.manualluxo.com.br
```

## Pré-requisitos

- Domínio registrado (ex: manualluxo.com.br)
- Servidor web para hospedagem (ex: AWS S3, Vercel, Netlify, GitHub Pages)
- Certificado SSL (geralmente fornecido gratuitamente pelo provedor de hospedagem)

---

## Passo 1: Registrar o Domínio

### Opções de Registro no Brasil

1. **Registro.br** (recomendado para .com.br)
   - Acesse: https://registro.br
   - Custo: ~R$ 40/ano
   - Processo: Buscar domínio → Verificar disponibilidade → Registrar

2. **Provedores Internacionais**
   - GoDaddy, Namecheap, Google Domains
   - Suportam .com, .app, .tech, etc.
   - Custo: ~$10-15/ano

### Recomendação de Domínio

Para o ManualLuxo, sugerimos:
- **Principal**: `manualluxo.com.br` ou `manualluxo.app`
- **Subdomínio para política**: `politica.manualluxo.com.br`

---

## Passo 2: Escolher Provedor de Hospedagem

### Opção A: AWS S3 + CloudFront (Recomendado para Produção)

**Vantagens:**
- Alta disponibilidade e performance
- CDN global integrado
- Certificado SSL gratuito via AWS Certificate Manager
- Custo baixo (~$1-5/mês)

**Configuração:**

1. **Criar bucket S3:**
   ```bash
   aws s3 mb s3://politica-manualluxo
   aws s3 website s3://politica-manualluxo --index-document index.html
   ```

2. **Fazer upload da política:**
   ```bash
   aws s3 cp privacy-policy.html s3://politica-manualluxo/privacy-policy.html --acl public-read
   ```

3. **Configurar CloudFront:**
   - Criar distribuição CloudFront apontando para o bucket S3
   - Solicitar certificado SSL no AWS Certificate Manager
   - Configurar domínio personalizado (CNAME)

4. **Configurar DNS:**
   - No provedor de domínio, adicionar registro CNAME:
     ```
     politica.manualluxo.com.br → d1234abcd.cloudfront.net
     ```

### Opção B: Vercel (Mais Simples)

**Vantagens:**
- Deploy extremamente simples
- SSL automático
- Gratuito para projetos pequenos
- Interface amigável

**Configuração:**

1. **Instalar Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Criar projeto:**
   ```bash
   mkdir politica-manualluxo
   cd politica-manualluxo
   cp /caminho/para/privacy-policy.html index.html
   ```

3. **Deploy:**
   ```bash
   vercel --prod
   ```

4. **Configurar domínio personalizado:**
   - No dashboard Vercel: Settings → Domains
   - Adicionar `politica.manualluxo.com.br`
   - Seguir instruções de configuração DNS

### Opção C: GitHub Pages (Gratuito)

**Vantagens:**
- Totalmente gratuito
- SSL automático
- Versionamento integrado

**Configuração:**

1. **Criar repositório no GitHub:**
   ```bash
   git init politica-manualluxo
   cd politica-manualluxo
   cp /caminho/para/privacy-policy.html index.html
   git add .
   git commit -m "Add privacy policy"
   git remote add origin https://github.com/seu-usuario/politica-manualluxo.git
   git push -u origin main
   ```

2. **Ativar GitHub Pages:**
   - Repositório → Settings → Pages
   - Source: Deploy from a branch → main
   - Custom domain: `politica.manualluxo.com.br`

3. **Configurar DNS:**
   - Adicionar registros no provedor de domínio:
     ```
     CNAME: politica → seu-usuario.github.io
     ```

---

## Passo 3: Configurar DNS

### Registros DNS Necessários

No painel do seu provedor de domínio (Registro.br, GoDaddy, etc.):

1. **Para subdomínio (politica.manualluxo.com.br):**
   ```
   Tipo: CNAME
   Nome: politica
   Valor: [URL do provedor de hospedagem]
   TTL: 3600
   ```

2. **Para domínio raiz (manualluxo.com.br):**
   ```
   Tipo: A
   Nome: @
   Valor: [IP do servidor]
   TTL: 3600
   ```

### Tempo de Propagação

- DNS leva de 15 minutos a 48 horas para propagar globalmente
- Use ferramentas como https://dnschecker.org para verificar

---

## Passo 4: Atualizar o Aplicativo

Após configurar o domínio, atualize as URLs no código:

### 1. Arquivo `app.config.ts`

Adicione a URL da política:

```typescript
const env = {
  // ... outras configurações
  privacyPolicyUrl: "https://politica.manualluxo.com.br",
};

const config: ExpoConfig = {
  // ... outras configurações
  extra: {
    privacyPolicyUrl: env.privacyPolicyUrl,
  },
};
```

### 2. Atualizar Links nos Perfis

Substitua a URL temporária pela permanente em todos os arquivos de perfil:

**Antes:**
```typescript
Linking.openURL("https://8082-i1o3rjmtahni1kytlfwz8-77406fa3.us2.manus.computer/privacy-policy.html")
```

**Depois:**
```typescript
import Constants from 'expo-constants';
const privacyUrl = Constants.expoConfig?.extra?.privacyPolicyUrl || "https://politica.manualluxo.com.br";
Linking.openURL(privacyUrl)
```

**Arquivos a atualizar:**
- `app/(tabs)/profile.tsx`
- `app/(technician)/profile.tsx`
- `app/(manager)/profile.tsx`
- `app/(builder)/profile.tsx`

### 3. Atualizar Google Play Console

1. Acesse Google Play Console
2. Navegue até: App → Política de Privacidade
3. Atualize a URL para: `https://politica.manualluxo.com.br`
4. Salve as alterações

---

## Passo 5: Verificação e Testes

### Checklist de Verificação

- [ ] Domínio registrado e ativo
- [ ] DNS configurado corretamente
- [ ] Política de privacidade acessível via HTTPS
- [ ] Certificado SSL válido (cadeado verde no navegador)
- [ ] Conteúdo da política completo e formatado
- [ ] Links no app atualizados
- [ ] Teste em dispositivos iOS e Android
- [ ] Google Play Console atualizado

### Comandos de Teste

```bash
# Verificar DNS
nslookup politica.manualluxo.com.br

# Testar HTTPS
curl -I https://politica.manualluxo.com.br

# Verificar certificado SSL
openssl s_client -connect politica.manualluxo.com.br:443 -servername politica.manualluxo.com.br
```

---

## Custos Estimados

| Item | Provedor | Custo Mensal | Custo Anual |
|------|----------|--------------|-------------|
| Domínio .com.br | Registro.br | - | R$ 40 |
| Domínio .app | Google Domains | - | $15 (~R$ 75) |
| Hospedagem S3 | AWS | R$ 1-5 | R$ 12-60 |
| Hospedagem Vercel | Vercel | Gratuito | Gratuito |
| Hospedagem GitHub Pages | GitHub | Gratuito | Gratuito |

**Recomendação de Custo-Benefício:**
- **Startup/MVP**: GitHub Pages (gratuito)
- **Produção**: Vercel (gratuito) ou AWS S3 + CloudFront (R$ 50-100/ano)

---

## Manutenção

### Atualização da Política

Quando precisar atualizar o conteúdo da política:

1. **Editar arquivo local:**
   ```bash
   vim privacy-policy.html
   ```

2. **Deploy (depende do provedor):**
   
   **AWS S3:**
   ```bash
   aws s3 cp privacy-policy.html s3://politica-manualluxo/privacy-policy.html --acl public-read
   ```
   
   **Vercel:**
   ```bash
   vercel --prod
   ```
   
   **GitHub Pages:**
   ```bash
   git add privacy-policy.html
   git commit -m "Update privacy policy"
   git push
   ```

### Renovação de Domínio

- Configure renovação automática no provedor de domínio
- Adicione lembrete no calendário 30 dias antes do vencimento

---

## Troubleshooting

### Problema: DNS não resolve

**Solução:**
```bash
# Limpar cache DNS local
sudo dscacheutil -flushcache  # macOS
ipconfig /flushdns             # Windows
sudo systemd-resolve --flush-caches  # Linux
```

### Problema: Certificado SSL inválido

**Solução:**
- Verificar se o certificado foi emitido para o domínio correto
- Aguardar propagação DNS completa
- Reemitir certificado no provedor de hospedagem

### Problema: Erro 403 Forbidden (S3)

**Solução:**
```bash
# Tornar arquivo público
aws s3api put-object-acl --bucket politica-manualluxo --key privacy-policy.html --acl public-read
```

---

## Contato e Suporte

Para dúvidas sobre a configuração:
- **Registro.br**: https://registro.br/ajuda/
- **AWS Support**: https://aws.amazon.com/support/
- **Vercel Support**: https://vercel.com/support
- **GitHub Pages**: https://docs.github.com/pages

---

## Referências

- [Google Play Console - Política de Privacidade](https://support.google.com/googleplay/android-developer/answer/9859455)
- [AWS S3 Static Website Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
- [Vercel Custom Domains](https://vercel.com/docs/concepts/projects/custom-domains)
- [GitHub Pages Documentation](https://docs.github.com/en/pages)
- [LGPD - Lei Geral de Proteção de Dados](https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd)

---

**Última atualização:** 27 de dezembro de 2024
