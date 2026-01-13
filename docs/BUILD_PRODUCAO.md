# Manual Deluxe - Guia de Build para Produção

## Informações da Versão Atual

| Campo | Valor |
|-------|-------|
| **Version** | 1.1.0 |
| **VersionCode (Android)** | 10019 |
| **BuildNumber (iOS)** | 10019 |
| **Bundle ID** | space.manus.manualluxo.t20251224222954 |
| **EAS Project ID** | 5ff02a82-43ed-4983-abb5-e58f6c998cb7 |

---

## Opção 1: Build na Nuvem (EAS Build) - RECOMENDADO

### Pré-requisitos
- Node.js 18+ instalado
- Conta Expo (já configurada: @manualdeluxe)

### Passos

```bash
# 1. Clone ou baixe o projeto
cd /caminho/para/manualluxo

# 2. Instale dependências
pnpm install

# 3. Configure o token Expo
export EXPO_TOKEN="sf-eVAnVV4C-Byr21FNy5BVn0XYt4uIHMgFNDMMN"

# 4. Inicie o build para Android
eas build --platform android --profile production

# 5. Quando perguntar "Generate a new Android Keystore?", responda: Y

# 6. Aguarde o build (15-30 minutos)
# O link do AAB será exibido ao final
```

### Download do AAB
Após o build, acesse:
- https://expo.dev/accounts/manualdeluxe/projects/manualluxo/builds

---

## Opção 2: Build Local (Requer Android SDK)

### Pré-requisitos
- Android Studio instalado
- Android SDK 34+
- Java JDK 17+
- Gradle 8+

### Passos

```bash
# 1. Configure variáveis de ambiente
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools

# 2. Gere o projeto nativo
npx expo prebuild --platform android

# 3. Entre no diretório Android
cd android

# 4. Gere o AAB de produção
./gradlew bundleRelease

# 5. O AAB estará em:
# android/app/build/outputs/bundle/release/app-release.aab
```

---

## Opção 3: Usar Keystore Existente

O projeto já possui um Keystore gerado:

| Campo | Valor |
|-------|-------|
| **Arquivo** | `manualdeluxe.keystore` |
| **Alias** | `manualdeluxe` |
| **Senha do Keystore** | `ManualDeluxe2025` |
| **Senha da Chave** | `ManualDeluxe2025` |
| **Validade** | 27 anos (até 2053) |
| **SHA1** | `4B:9C:1E:21:27:40:0C:D9:0D:F6:90:CA:9A:7D:0F:5B:40:5F:B4:5C` |

### Para usar o Keystore no EAS:

```bash
# Configure credenciais locais (já configurado em eas.json)
eas build --platform android --profile production
```

---

## Upload para Google Play Console

### 1. Acesse o Console
https://play.google.com/console

### 2. Selecione o App
Manual Deluxe

### 3. Vá para Produção
Versão > Produção > Criar nova versão

### 4. Faça Upload do AAB
- Arraste o arquivo `app-release.aab` ou `manualluxo-v1_1_0.aab`
- Aguarde processamento

### 5. Preencha as Notas da Versão
```
Versão 1.1.0 - Atualização Principal

Novidades:
• Sistema de planos e assinaturas (Starter, Professional, Enterprise)
• Avaliação gratuita de 30 dias
• Personalização de marca para construtoras
• Sistema de ajuda contextual em todos os formulários
• Dashboard master com gestão de usuários
• Importação de dados em massa (CSV)
• Onboarding wizard para novos usuários

Melhorias:
• Performance otimizada
• 81 pacotes atualizados
• Correções de bugs
```

### 6. Revise e Publique
- Revise as informações
- Clique em "Iniciar lançamento para Produção"

---

## Verificação Pós-Upload

### Checklist
- [ ] VersionCode 10019 aceito (maior que 10018)
- [ ] Nenhum erro de assinatura
- [ ] Permissões declaradas corretamente
- [ ] Política de privacidade vinculada
- [ ] Capturas de tela atualizadas
- [ ] Descrição do app completa

### URLs Importantes
- **Política de Privacidade**: https://manualdeluxe.com/privacy-policy
- **Website**: https://manualdeluxe.com
- **Suporte**: contato@manualdeluxe.com

---

## Troubleshooting

### Erro: "Código de versão já usado"
Incremente o `versionCode` em `app.config.ts`:
```typescript
android: {
  versionCode: 10020, // Incrementar
}
```

### Erro: "APK oculto por versão superior"
O novo APK deve ter versionCode maior que todos os existentes.
Verifique em: Play Console > Biblioteca de artefatos

### Erro: "Keystore inválido"
Use o Keystore fornecido ou gere um novo:
```bash
keytool -genkeypair -v -storetype JKS -keyalg RSA -keysize 2048 \
  -validity 10000 -storepass SENHA -keypass SENHA \
  -alias manualdeluxe -keystore novo.keystore
```

---

## Contato

Para suporte técnico:
- Email: suporte@manualdeluxe.com
- Website: https://manualdeluxe.com
